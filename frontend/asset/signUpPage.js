const form = document.getElementById("signupForm");
const $firstName = document.getElementById("firstName");
const $lastName = document.getElementById("lastName");
const $username = document.getElementById("username");
const $email = document.getElementById("email");
const $password = document.getElementById("password");
const $confirm = document.getElementById("confirmPassword");

form.addEventListener("submit", function (e) {
  e.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  if ($password.value !== $confirm.value) {
    alert("Mật khẩu không khớp!");
    $confirm.focus();
    return;
  }

  alert(`Tạo tài khoản: ${$username.value}`);

});
