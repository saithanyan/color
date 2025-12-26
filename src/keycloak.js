import Keycloak from "keycloak-js";

const config = {
    url: import.meta.env.VITE_KEYCLOAK_URL || "http://localhost:8090",
    realm: "Hueme",
    clientId: "hueme-web",
};
console.log("Keycloak Config:", config);
const keycloak = new Keycloak(config);

export default keycloak;
