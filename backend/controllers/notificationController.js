const Notification = require('../models/Notification');

exports.getNotifications = async (req, res, next) => {
  try {
    const query = {
      isActive: true,
      $or: [
        { targetRole: 'all' },
        { targetRole: req.user.role },
        { targetUser: req.user._id }
      ]
    };
    const notifications = await Notification.find(query)
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = notifications.filter(n => !n.readBy.includes(req.user._id)).length;
    res.json({ success: true, notifications, unreadCount });
  } catch (err) { next(err); }
};

exports.createNotification = async (req, res, next) => {
  try {
    const notification = await Notification.create({ ...req.body, createdBy: req.user._id });
    // Emit via socket.io
    const io = req.app.get('io');
    if (io) io.emit('new_notification', notification);
    res.status(201).json({ success: true, notification });
  } catch (err) { next(err); }
};

exports.markAsRead = async (req, res, next) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { $addToSet: { readBy: req.user._id } });
    res.json({ success: true, message: 'Marked as read' });
  } catch (err) { next(err); }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    const query = { $or: [{ targetRole: 'all' }, { targetRole: req.user.role }, { targetUser: req.user._id }] };
    await Notification.updateMany(query, { $addToSet: { readBy: req.user._id } });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) { next(err); }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) { next(err); }
};
