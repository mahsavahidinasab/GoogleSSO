require('dotenv').config();

const session = require('express-session');

const passport = require('passport');

const GoogleStrategy = require('passport-google-oauth20').Strategy;

const express = require('express');

const app = express();
app.set('view engine', 'ejs');


//  step 7 add session and passport middleware
app.use(session({

  secret: process.env.SESSION_SECRET,

  resave: false,

  saveUninitialized: false

}));

app.use(passport.initialize());

app.use(passport.session());


// step 8 configure the Google Strategy

passport.use(new GoogleStrategy({

  clientID: process.env.GOOGLE_CLIENT_ID,

  clientSecret: process.env.GOOGLE_CLIENT_SECRET,

  callbackURL: '/auth/google/callback'

}, (accessToken, refreshToken, profile, done) => {

  return done(null, profile);

}));

passport.serializeUser((user, done) =>{

    console.log("serializedUser called");
    console.log(user);
    done(null, user)
} );

passport.deserializeUser((user, done) => {
    console.log("deserializeUser called");
    console.log(user)
    done(null, user)
});

// Redirect the user to Google's login page

app.get('/auth/google', passport.authenticate('google', {

  scope: ['profile', 'email']

}));

app.get(
    '/auth/google/callback',
    passport.authenticate('google', {
        failureRedirect: '/'
    }),
    (req, res) => {
        res.redirect('/dashboard');
    }
);


// Clear the session and redirect home

app.get('/logout', (req, res) => {

  req.logout(() => res.redirect('/'));

});

// creating dashboard for authenticated users

function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }

    res.redirect('/');
}

app.get('/dashboard', ensureAuthenticated, (req, res) => {
    res.render('dashboard', {
        user: req.user
    });
});


// Pass the User to Your Views

app.get('/', (req, res) => {

  res.render('index', {

    user: req.user || null

  });

});

app.listen(process.env.PORT || 3000, () => {
    console.log("Server's up! Come and get it: http://localhost:3000/");;
});