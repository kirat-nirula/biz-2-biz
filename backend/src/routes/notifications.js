import { Router } from 'express';
import Notification from '../models/Notification.js';
import { requireAuth } from '../middleware/auth.js';
import { validateObjectIdParam } from '../utils/validators.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const uid = req.user._id.toString();
    const notifications = await Notification.find({
      $or: [
        { user_id: req.user._id },
        { user_id: null, role: req.user.role },
      ],
    })
      .sort({ created_at: -1 })
      .limit(50);

    const list = notifications.map((n) => {
      const json = n.toJSON();
      if (!n.user_id) {
        json.is_read = Boolean(n.is_read) || (n.read_by || []).some((id) => id.toString() === uid);
      }
      return json;
    });

    const unreadCount = list.filter((n) => !n.is_read).length;
    return res.json({ data: list, unreadCount });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/read', requireAuth, validateObjectIdParam('id'), async (req, res, next) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif) return res.status(404).json({ error: 'Notification not found' });

    const uid = req.user._id.toString();
    const isPersonalOwner = notif.user_id && notif.user_id.toString() === uid;
    const isRoleBroadcast = !notif.user_id && notif.role === req.user.role;

    if (!isPersonalOwner && !isRoleBroadcast) {
      return res.status(403).json({ error: 'Not authorized to update this notification' });
    }

    if (isPersonalOwner) {
      notif.is_read = true;
      await notif.save();
    } else {
      await Notification.updateOne(
        { _id: notif._id },
        { $addToSet: { read_by: req.user._id } }
      );
    }

    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/read-all', requireAuth, async (req, res, next) => {
  try {
    await Promise.all([
      Notification.updateMany({ user_id: req.user._id }, { $set: { is_read: true } }),
      Notification.updateMany(
        { user_id: null, role: req.user.role },
        { $addToSet: { read_by: req.user._id } }
      ),
    ]);
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
