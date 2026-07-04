import Notification from '../models/Notification.js';

/**
 * Create a notification for a user
 */
export const createNotification = async ({ userId, type, title, message, link }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      link,
    });
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    return null;
  }
};

/**
 * Notify all supporters of an issue about a status change
 */
export const notifyIssueSupporters = async (issue, updateMessage) => {
  try {
    const notifications = issue.supporters.map((supporterId) => ({
      user: supporterId,
      type: 'issue',
      title: `Issue ${issue.issueNumber} Updated`,
      message: updateMessage,
      link: `/issues/${issue.issueNumber}`,
    }));

    if (issue.reportedBy && !issue.supporters.includes(issue.reportedBy)) {
      notifications.push({
        user: issue.reportedBy,
        type: 'issue',
        title: `Issue ${issue.issueNumber} Updated`,
        message: updateMessage,
        link: `/issues/${issue.issueNumber}`,
      });
    }

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }
  } catch (error) {
    console.error('Failed to notify supporters:', error.message);
  }
};

/**
 * Award badge to user and send notification
 */
export const awardBadge = async (user, badgeName, icon, color) => {
  const existingBadge = user.badges.find((b) => b.name === badgeName);
  if (existingBadge) return;

  user.badges.push({ name: badgeName, icon, color, earnedAt: new Date() });
  await user.save();

  await createNotification({
    userId: user._id,
    type: 'badge',
    title: 'Congratulations!',
    message: `You earned a new badge: ${badgeName}`,
  });
};
