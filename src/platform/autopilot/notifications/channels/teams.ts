/**
 * Microsoft Teams Notification Channel
 */

export interface TeamsConfig {
  webhook_url: string;
}

/**
 * Send a notification to Microsoft Teams
 */
export async function sendTeamsNotification(
  config: TeamsConfig,
  title: string,
  message: string,
  facts?: Array<{ name: string; value: string }>
): Promise<boolean> {
  try {
    const payload = {
      '@type': 'MessageCard',
      '@context': 'https://schema.org/extensions',
      summary: title,
      themeColor: '0078D4',
      title,
      text: message,
      sections: facts ? [{
        facts,
      }] : undefined,
    };

    const response = await fetch(config.webhook_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    return response.ok;
  } catch (error) {
    console.error('Failed to send Teams notification:', error);
    return false;
  }
}
