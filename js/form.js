const form = document.getElementById("contactForm");

form.addEventListener("submit", function(e){

    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    const formMessage = document.getElementById("formMessage");

    if(name === "" || email === "" || message === ""){
        formMessage.textContent = "Заполните все поля!";
        formMessage.style.color = "red";
        return;
    }

    if(!email.includes("@")){
        formMessage.textContent = "Введите корректный email";
        formMessage.style.color = "red";
        return;
    }

    formMessage.textContent = "Сообщение успешно отправлено!";
    formMessage.style.color = "lightgreen";

    form.reset();
});