document
.getElementById("forgotForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const messageBox = document.getElementById("messageBox");

    if (!email) return;

    try {
      const res = await fetch(
        `/api/user/forgot-password?email=${encodeURIComponent(email)}`
      );
      const body = await res.json();

      messageBox.classList.remove(
        "d-none",
        "alert-danger",
        "alert-success",
        "alert-info"
      );

      if (res.status === 200 && body.status === 200) {
        messageBox.classList.add("alert-success");
        messageBox.innerHTML = ` ${body.message || "Email khôi phục đã được gửi. Vui lòng kiểm tra hộp thư!"}`;
      } else {
        messageBox.classList.add("alert-danger");
        messageBox.innerHTML = `❌ Không thể gửi email: ${body.message || "Lỗi không xác định"}`;
      }
    } catch (err) {
      messageBox.classList.remove("d-none");
      messageBox.classList.add("alert-danger");
      messageBox.innerHTML =
        "❌ Đã xảy ra lỗi khi gửi yêu cầu. Vui lòng thử lại sau.";
      console.error(err);
    }
  });
