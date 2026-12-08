import dotenv from "dotenv";
dotenv.config();

import { setupKinde, protectRoute, getUser, GrantType } from "@kinde-oss/kinde-node-express";
import express from "express";

import { Users, Organizations, init } from "@kinde/management-api-js";
init();

const app = express();
const port = 3000;

app.use(express.static("public"));
const config = {
  grantType: GrantType.AUTHORIZATION_CODE,
  clientId: process.env.KINDE_CLIENT_ID,
  issuerBaseUrl: process.env.KINDE_ISSUER_URL,
  siteUrl: process.env.KINDE_SITE_URL,
  secret: process.env.KINDE_CLIENT_SECRET,
  redirectUrl: process.env.KINDE_REDIRECT_URL,
  unAuthorisedUrl: process.env.KINDE_SITE_URL,
  postLogoutRedirectUrl: process.env.KINDE_POST_LOGOUT_REDIRECT_URL,
};

app.set("view engine", "pug");
const client = setupKinde(config, app);

app.get("/", async (req, res) => {
  if (await client.isAuthenticated(req)) {
    // I'm getting here the Organization code from the client object.
    console.log(await client.getOrganization(req));
    res.redirect("/admin");
  } else {
    res.render("index", {
      title: "Hey",
      message: "Hello there! what would you like to do?",
    });
  }
});

app.get("/admin", protectRoute, getUser, async (req, res) => {

  const { users } = await Users.getUsers();
  const { organizations } = await Organizations.getOrganizations();

  console.log("User:");
  console.log(users);
  console.log("Organizations:");
  console.log(organizations);

  res.render("admin", {
    title: "Admin",
    user: req.user,
    organizations: organizations
  });
});

app.listen(port, () => {
  console.log(`Kinde Express Starter Kit listening on port ${port}!`);
});
