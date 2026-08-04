const AuditLog = require('../models/AuditLog');

const audit = (action, resource) => async (req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = async (data) => {
    try {
      await AuditLog.create({
        userId: req.user?._id,
        userName: req.user?.name || 'System',
        userRole: req.user?.role || 'system',
        action,
        resource,
        details: JSON.stringify(req.body).slice(0, 200),
        ipAddress: req.ip || req.connection?.remoteAddress,
        userAgent: req.headers['user-agent']?.slice(0, 100),
        status: res.statusCode < 400 ? 'Success' : 'Failed'
      });
    } catch (err) {
      console.error('Audit log error:', err.message);
    }
    return originalJson(data);
  };
  next();
};

module.exports = { audit };
