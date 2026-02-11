require("dotenv").config({ quiet: true });

const nodemailer = require("nodemailer");
var express = require("express");
var app = express();
var projects = require("./projects.json");
var { engine } = require("express-handlebars");
var path = require("path");
var bodyParser = require("body-parser");

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
 
app.use(express.static("public"));

app.set("views", path.join(__dirname, "views"));
app.engine(".hbs", engine({
    extname: ".hbs",
    defaultLayout: false,
    helpers: require("./helpers")
}));

app.set("view engine", ".hbs");

app.get("/", function(req, res) {
    res.render("home");
})
app.get('/work', function(req, res) {
    res.render('work', {projects: projects});
});
app.get('/contact', function(req, res) {
    res.render('contact');
});
app.get('/project/:pid', function(req, res) {
    var pid = req.params.pid;
    var thisproject = projects[pid];
    console.log(pid);
    console.log(thisproject);
    if (!thisproject) {
        return res.status(404).send('Project not found');
    }
    res.render('project', {project: thisproject});
});

let transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD
    }
});
app.post('/contact', function(req, res, next) {
    console.log("Contact form posted"); 
    console.log(req.body);
    var name = req.body.fullname;
    var email = req.body.email;
    var subject = req.body.subject;
    var note = req.body.note;
    var mail = {
        from: name + ' <' + email + '>',
        to: process.env.EMAIL,
        subject: subject,
        text: note,
        html: '<p>' + note + '</p>'
    };
    transporter.sendMail(mail, function(error, info) {
        if (error) {
            console.log(error);
            return res.status(500).send('Failed to send email');
        }
        console.log('Message sent: ' + info.response);
        res.redirect('/contact');  // or res.send('OK') / render a thank-you page
    });
});

var port = process.env.PORT || 8080;
app.listen(port);
console.log("Server listening on port", port);