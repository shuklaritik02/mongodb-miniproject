const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const Chat = require("./models/chat.js");
const methodOverride = require("method-override");

app.use(express.urlencoded({ extended: true })); 
const dirnamePath = __dirname; 
app.set("views", path.join(dirnamePath, "views"));
app.set("view engine", "ejs");

// form me query string ya hidden input ke through method override karne ke liye
app.use(methodOverride("_method"));

app.use(express.static(path.join(dirnamePath, "public")));

main()
  .then(() => {
    console.log("connection success");
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/whatsapp");
}
app.get("/", (req, res) => {
  res.send("app is working");
});

app.get("/chats", async (req, res) => {
  try {
    const allchats = await Chat.find(); 
    res.render("index", { allchats }); 
  } catch (err) {
    console.log(err);
    res.send("Error fetching chats");
  }
});


// new chat route
app.get("/chats/new" , (req, res) => {
  res.render("new.ejs");
})

// chat post route

app.post("/chats", (req, res) => {
  let { from, to, message } = req.body;

  let newchat = new Chat({
    from: from,
    to: to,
    message: message,
    created: new Date()
  });

  newchat.save()
    .then((savedChat) => {
      console.log("New Chat Saved:", savedChat);
      res.redirect("/chats");
    })
    .catch((err) => {
      console.log(err);
      res.send("Error saving chat");
    });
});

// edit route

app.get("/chats/:id/edit",  async (req, res)=> {
  let {id} =  req.params;
 let chat = await Chat.findById(id)
  res.render("edit.ejs", {chat})
})

// put request

app.put("/chats/:id", async (req, res)=> {
  let {id} = req.params;
  let  { edit: newmessage} = req.body
  let updatechat = await Chat.findByIdAndUpdate(id , {message : newmessage} , { runValidators: true , new : true});

  res.redirect("/chats")
});

// delete  route

app.delete("/chats/:id", async (req, res)=> {
  let {id} = req.params;
  let deletechat = await Chat.findByIdAndDelete(id);
  res.redirect("/chats");
});


app.listen(8080, () => {
  console.log("app is listening on port 8080");
});