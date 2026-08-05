/*
 * SmartCharge AI — ESP32 Hardware Code
 * Sends real Battery + Energy data to backend server
 *
 * Board: ESP32 Dev Module
 * Libraries needed (install via Arduino Library Manager):
 *   - ArduinoJson  by Benoit Blanchon
 *   - HTTPClient   (built-in with ESP32)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ─── WiFi Credentials ────────────────────────────────────────
const char* WIFI_SSID     = "IOT";
const char* WIFI_PASSWORD = "12345678";

// ─── Backend Server ───────────────────────────────────────────
const char* BATTERY_URL = "http://10.65.95.250:8888/api/battery";
const char* ENERGY_URL  = "http://10.65.95.250:8888/api/energy";

// ─── Sensor Pin Definitions ───────────────────────────────────
#define VOLTAGE_PIN       34
#define CURRENT_PIN       35
#define TEMP_PIN          32
#define SOLAR_VOLT_PIN    33
#define SOLAR_CURR_PIN    36
#define RELAY_PIN         26
#define SOC_PIN           39

// ─── Calibration Constants ────────────────────────────────────
#define VOLTAGE_DIVIDER   11.0
#define CURRENT_OFFSET    2.5
#define CURRENT_SCALE     0.066
#define ADC_REF           3.3
#define ADC_MAX           4095.0

// ─── Interval ─────────────────────────────────────────────────
#define SEND_INTERVAL_MS  5000

unsigned long lastSendTime = 0;
String macAddress;

// ─────────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, HIGH);

  connectWiFi();
  macAddress = WiFi.macAddress();
  Serial.println("MAC Address: " + macAddress);
}

// ─────────────────────────────────────────────────────────────
void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi lost. Reconnecting...");
    connectWiFi();
  }

  if (millis() - lastSendTime >= SEND_INTERVAL_MS) {
    lastSendTime = millis();
    sendBatteryData();
    sendEnergyData();
  }
}

// ─── WiFi Connect ─────────────────────────────────────────────
void connectWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ WiFi Failed. Retrying in 10s...");
    delay(10000);
  }
}

// ─── Read Sensors ─────────────────────────────────────────────
float readVoltage() {
  int raw = analogRead(VOLTAGE_PIN);
  return (raw / ADC_MAX) * ADC_REF * VOLTAGE_DIVIDER;
}

float readCurrent() {
  int raw = analogRead(CURRENT_PIN);
  float voltage = (raw / ADC_MAX) * ADC_REF;
  return (voltage - CURRENT_OFFSET) / CURRENT_SCALE;
}

float readTemperature() {
  int raw = analogRead(TEMP_PIN);
  float voltage = (raw / ADC_MAX) * ADC_REF;
  return voltage * 100.0; // LM35: 10mV/°C
}

float readSOC() {
  int raw = analogRead(SOC_PIN);
  return (raw / ADC_MAX) * 100.0;
}

float readSolarVoltage() {
  int raw = analogRead(SOLAR_VOLT_PIN);
  return (raw / ADC_MAX) * ADC_REF * VOLTAGE_DIVIDER;
}

float readSolarCurrent() {
  int raw = analogRead(SOLAR_CURR_PIN);
  float voltage = (raw / ADC_MAX) * ADC_REF;
  return (voltage - CURRENT_OFFSET) / CURRENT_SCALE;
}

// ─── Send Battery Data ────────────────────────────────────────
void sendBatteryData() {
  float voltage     = readVoltage();
  float current     = readCurrent();
  float temperature = readTemperature();
  float soc         = readSOC();
  float power       = voltage * current;
  bool  relayOn     = digitalRead(RELAY_PIN);

  String chargingStatus = "Idle";
  if (current > 0.5)         chargingStatus = "Charging";
  else if (soc >= 99.0)      chargingStatus = "Complete";
  else if (temperature > 60) chargingStatus = "Fault";

  StaticJsonDocument<300> doc;
  doc["vehicleId"]      = "BUS-001";
  doc["macAddress"]     = macAddress;
  doc["voltage"]        = round(voltage * 100.0) / 100.0;
  doc["current"]        = round(current * 100.0) / 100.0;
  doc["power"]          = round(power * 100.0) / 100.0;
  doc["temperature"]    = round(temperature * 10.0) / 10.0;
  doc["soc"]            = round(soc);
  doc["soh"]            = 94;
  doc["chargingStatus"] = chargingStatus;
  doc["relayStatus"]    = relayOn ? "ON" : "OFF";
  doc["systemStatus"]   = "Active";

  String body;
  serializeJson(doc, body);
  Serial.println("📤 Battery: " + body);
  postJSON(BATTERY_URL, body);
}

// ─── Send Energy Data ─────────────────────────────────────────
void sendEnergyData() {
  float solarVoltage  = readSolarVoltage();
  float solarCurrent  = readSolarCurrent();
  float solarBattVolt = solarVoltage * 0.98;
  float solarBattPct  = readSOC();
  bool  relayOn       = digitalRead(RELAY_PIN);

  String chargingSource = solarCurrent > 0.3 ? "Solar" : "Grid";
  String gridStatus     = chargingSource == "Grid" ? "ON" : "OFF";

  StaticJsonDocument<256> doc;
  doc["macAddress"]            = macAddress;
  doc["solarVoltage"]          = round(solarVoltage * 100.0) / 100.0;
  doc["solarCurrent"]          = round(solarCurrent * 100.0) / 100.0;
  doc["solarBatteryVoltage"]   = round(solarBattVolt * 100.0) / 100.0;
  doc["solarBatteryPercentage"]= round(solarBattPct);
  doc["gridStatus"]            = gridStatus;
  doc["relayStatus"]           = relayOn ? "ON" : "OFF";
  doc["chargingSource"]        = chargingSource;

  String body;
  serializeJson(doc, body);
  Serial.println("📤 Energy: " + body);
  postJSON(ENERGY_URL, body);
}

// ─── HTTP POST Helper ─────────────────────────────────────────
void postJSON(const char* url, String& body) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ No WiFi — skipping POST");
    return;
  }

  HTTPClient http;
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(8000);

  int httpCode = http.POST(body);

  if (httpCode == 200 || httpCode == 201) {
    Serial.println("✅ POST success: " + String(httpCode));
  } else {
    Serial.println("❌ POST failed: " + String(httpCode));
    Serial.println("Response: " + http.getString());
  }

  http.end();
}
