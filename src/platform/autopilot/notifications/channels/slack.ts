/**
 * Slack Notification Channel
 */

export interface SlackConfig {
  webhook_url: string;
  channel?: string;
  username?: string;
  icon_emoji?: string;
}

/**
 * Send a notification to Slack
 */
export async function sendSlackNotification(
  config: SlackConfig,
  message: string,
  attachments?: Array<{
    color?: string;
    title?: string;
    text?: string;
    fields?: Array<{ title: string; value: string; short?: boolean }>;
  }>
): Promise<boolean> {
  try {
    const payload = {
      text: message,
      channel: config.channel,
      username: config.username || 'AEGIS Autopilot',
      icon_emoji: config.icon_emoji || ':shield:',
      attachments,
    };

    const response = await fetch(config.webhook_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    return response.ok;
  } catch (error) {
    console.error('Failed to send Slack notification:', error);
    return false;
  }
}
