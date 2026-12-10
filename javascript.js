
$(document).ready(function() {

  function qs(selector) {
      return document.querySelector(selector);
  }

  let username = "";
  let password = "";


  let qrcode_ticket = null;



  function switch_to_login(){
    qs(".menu").style.display = "block";
    qs(".create").style.display = "none";
    qs(".home").style.display = "none";

    qs("#username").value = "";
    qs("#password").value = "";
    qs("#user").value = "";

    qs("#login_message").textContent = "";
  }



  function switch_to_create(){
    qs(".menu").style.display = "none";
    qs(".create").style.display = "block";
    qs(".home").style.display = "none";

    qs("#new_username").value = "";
    qs("#new_email").value = "";
    qs("#new_password").value = "";
    qs("#new_YoB").value = "";

    qs("#create_message").textContent = "";
  }



  function switch_to_home(){
    qs(".menu").style.display = "none";
    qs(".create").style.display = "none";
    qs(".home").style.display = "block";

    dashboard();
  }



  function create_account(){
    let new_username = qs("#new_username").value.trim();
    let new_email = qs("#new_email").value.trim();
    let new_password = qs("#new_password").value.trim();
    let new_YoB = qs("#new_YoB").value.trim();

    let is_valid = true;

    if(new_username == "" || new_username == null){
      is_valid = false;

      qs("#create_message").textContent = "please input a value for your username";

      qs("#new_username").focus();
      return;
    }
    //else if(new_email == "" || new_email == null || !new_username.includes("@") || !new_username.includes(".") ) {
    else if(new_email == "" || new_email == null) {
      is_valid = false;

      qs("#create_message").textContent = "please input a valid email";

      qs("#new_email").focus();
      return;
    }
    else if(new_password == "" || new_password == null){
      is_valid = false;

      qs("#create_message").textContent = "please input a value for your password";

      qs("#new_password").focus();
      return;
    }
    else if(isNaN(new_YoB) || new_YoB == "" || new_YoB == null){
      is_valid = false;

      qs("#create_message").textContent = "please input a valid year in YYYY format";

      qs("#new_YoB").focus;
      return;
    }

    const date = new Date();
    let year = date.getFullYear();

    let age = year - new_YoB;

    const temp = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    let next_month = temp.toLocaleString("en-CA", { month: "long" })

    let pass_type = "";
    let pass_price = 0;

    if(age < 13){
      pass_type = "Free/Child"
      pass_price = 0;
    }
    else if(age < 18) {
      pass_type = "Teen";
      pass_price = 30;
    }
    else if (age < 60) {
      pass_type = "Adult";
      pass_price = 60;
    }
    else{
      pass_type = "Senior";
      pass_price = 45;
    }

    if(localStorage.getItem(`${new_username}_profile`)!== null)
    {
      qs("#create_message").textContent = `account with "${new_username}_profile" already exists`;
    }
    else{
      if(is_valid == true){

          const user = {
            username : new_username,
            email : new_email,
            password : new_password,
            YoB : new_YoB,
            age : age,
            pass_type : pass_type,
            pass_price : pass_price,
            pass_expiry: next_month
          };

        localStorage.setItem(`${new_username}_profile`, JSON.stringify(user));

        qs("#create_message").textContent = `success! welcome, ${new_username}, you will be redirected to login`;

        let redirect = setTimeout(switch_to_login, 5000);
      }
    }
  }



  function login(){
    username = qs("#username").value.trim();
    password = qs("#password").value.trim();

    try{
      const data = localStorage.getItem(`${username}_profile`);

      if(data){
        const login_info = JSON.parse(data);


        if(login_info.password == password){
          qs("#login_message").textContent = "successfull login, you will be redirected";

          let redirect = setTimeout(switch_to_home, 5000);
        }
        else{
          qs("#login_message").textContent = "error! password is wrong";

          //switch_to_login();
        }
      }
      else{
        qs("#login_message").textContent = "error! user not found or username wrong";
      }
    }
    catch(error){
      console.log(error);
    }
  }



  function close_account(){
    let message = "This will permanantly delete the account that is currently logged in";

    if(confirm(message)){
      localStorage.removeItems(`${username}_profile`);

      const temp = localStorage.getItem(`${username}_profile`);

      if(temp == null){
        alert("account deletion successfull");

        username = "";
        password = "";

        switch_to_login();
      }
      else {
        alert("account deletion NOT sucessfull");

        return;
      }
    }
    else {
      alert("account will NOT be deleted");
    }
  }



  function dashboard(){
    const user = JSON.parse(localStorage.getItem(`${username}_profile`));

    fetch_weather();

    create_ticket()

    const time = new Date();

    qs("#time").textContent = time.getMonth() + "/" + time.getDay() + "/" + time.getFullYear() + " " + time.toLocaleTimeString();


    qs("#user").textContent = "Welcome, " + username + "!";

    qs("#account_username").textContent = "Name: " + username;
    qs("#account_email").textContent = "Email: " + user.email;
    qs("#account_password").textContent = "Password: " + password;
    qs("#account_YoB").textContent = "Year of Birth: " + user.YoB;

    qs("#account_pass_type").textContent = "Pass Type: " + user.pass_type;
    qs("#account_pass_price").textContent = "Pass Price: $" + user.pass_price;

    qs("#account_pass_expiry").textContent = "Pass Expiry: " + user.pass_expiry;

    $("#qrcode").on("load", function() {
      $(this).toggleClass("blurred");
    });
  }




  function create_ticket(){
    let random_hash1 = Math.random() * (100 - 0) + 0;

    console.log(random_hash1);

    try{
      if(qrcode_ticket == null){
        qrcode_ticket = new QRCode(qs("#qrcode"), username + random_hash1);
      }
      else {
        let random_hash2 = Math.random() * (100 - 0) + 0;

        console.log(random_hash2);

        qrcode_ticket.makeCode(username + random_hash2);
      }
    }
    catch(error){
      console.log(error);
    }
  }



  async function fetch_weather(){
    const api_key = "e62dbb8b957fdc0fd86dcc59b8f1950d";
    let lat = 52.27;
    let lon = -113.81;

    const weather = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${api_key}`;

    try{
      const response = await fetch(weather);

      if(!response.ok){
        throw new Error(`request error! status ${response.status}: ${response.message}`);
      }

      const data = await response.json();
      console.log(data);

      qs("#temperature").textContent = "Temperature: " + data.main.temp.toFixed(1) + "°c";
    }
    catch(error){
      console.error(error);
    }
  }




  qs("#new_login").addEventListener("click", switch_to_create);

  qs("#create_new").addEventListener("click", create_account);

  qs("#login").addEventListener("click", login);

  qs("#logout").addEventListener("click", switch_to_login);

  qs("#close").addEventListener("click", close_account);

  qs("#generate_new").addEventListener("click", function() {
    qrcode_ticket.clear();

    create_ticket();
  });

  $("#qrcode").on("click", function() {
    $(this).toggleClass("blurred");
  });


  $("#toggle").on("click", function() {
    $(".header, .home, footer").toggleClass("light-mode");
  });
});
