
function generateCaptcha() {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let captcha = "";
  for (let i = 0; i < 5; i++) {
    captcha += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  document.getElementById("captchaText").textContent = captcha;
}

window.onload = generateCaptcha;

document.getElementById("contactForm").addEventListener("submit", function (e) {
  const captchaText = document.getElementById("captchaText").textContent.trim();
  const captchaInput = document.getElementById("captchaInput").value.trim();
  const errorBox = document.getElementById("captchaError");

  if (captchaInput != captchaText) {
    e.preventDefault();
    errorBox.classList.remove("d-none");
  } else {
    errorBox.classList.add("d-none");
    e.preventDefault();
    Swal.fire({
      title: "Xác minh thành công! Form đã được gửi!",
      icon: "success",
      draggable: true,
    });
  }
});
