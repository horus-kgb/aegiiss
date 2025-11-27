/**
 * HTML Report Generator
 */

/**
 * Generate HTML report
 */
export const htmlGenerator = {
  /**
   * Generate HTML report
   */
  async generate(config: {
    title: string;
    content: string;
    engagementId: string;
    includeCharts?: boolean;
  }): Promise<string> {
    return `
<!DOCTYPE html>
<html>
<head>
  <title>${config.title}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    h1 { color: #333; }
    .summary { background: #f5f5f5; padding: 15px; border-radius: 5px; }
    .finding { margin: 10px 0; padding: 10px; border-left: 3px solid #0078D4; }
  </style>
</head>
<body>
  <h1>${config.title}</h1>
  <div class="summary">
    ${config.content}
  </div>
  <p>Generated: ${new Date().toISOString()}</p>
</body>
</html>
    `.trim();
  },
};

