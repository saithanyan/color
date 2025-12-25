import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
    url: "http://localhost:8080",
    realm: "Hueme",
    clientId: "hueme-web",
});

export default keycloak;
