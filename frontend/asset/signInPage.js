const form = document.getElementById("signinForm");
const $u = document.getElementById("username");
const $p = document.getElementById("password");

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const username = $u.value.trim();
  const password = $p.value.trim();

  if (!username || !password) {
    alert("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
    return;
  }

  alert(`Login với: ${username}/${password}`);

});
