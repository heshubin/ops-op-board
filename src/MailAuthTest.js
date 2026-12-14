/**
 * 发信授权检查：一定会调用 MailApp.sendEmail，收件人只取白名单里的 William（R15）。
 * 在编辑器里运行 authorizeMailTest 会弹出 script.send_mail 授权框；授权后网页应用和触发器也能发信。
 *
 * @author William.He
 * @date 2026-12-01
 */

/** 授权测试邮件的主题和正文 */
const AUTH_TEST_MAIL = Object.freeze({
  SUBJECT: '[Ops Board 测试] 发信授权检查',
  BODY: '这是一封发信授权检查邮件，只发给白名单里的 william.he@yamibuy.com。收到说明 MailApp 已经可以使用。'
});

/**
 * 发一封只给 William 的测试邮件。
 *
 * @return {{sent: boolean, to: string}} 发送结果
 */
function authorizeMailTest() {
  requireAdmin_();
  const to = MAIL_WHITELIST[0];
  MailApp.sendEmail({ to: to, subject: AUTH_TEST_MAIL.SUBJECT, body: AUTH_TEST_MAIL.BODY });
  const result = { sent: true, to: to };
  console.log(JSON.stringify(result));
  return result;
}
