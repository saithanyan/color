#!/usr/bin/env python3
import requests
import json

KEYCLOAK_URL = "http://localhost:8090"
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin"
REALM_NAME = "Hueme"

def get_admin_token():
    url = f"{KEYCLOAK_URL}/realms/master/protocol/openid-connect/token"
    data = {
        'client_id': 'admin-cli',
        'username': ADMIN_USERNAME,
        'password': ADMIN_PASSWORD,
        'grant_type': 'password'
    }
    response = requests.post(url, data=data)
    return response.json()['access_token'] if response.status_code == 200 else None

def get_client_id(token):
    url = f"{KEYCLOAK_URL}/admin/realms/{REALM_NAME}/clients"
    headers = {'Authorization': f'Bearer {token}'}
    response = requests.get(url, headers=headers)
    
    if response.status_code == 200:
        clients = response.json()
        for client in clients:
            if client['clientId'] == 'hueme-web':
                return client['id']
    return None

def update_client(token, client_uuid):
    url = f"{KEYCLOAK_URL}/admin/realms/{REALM_NAME}/clients/{client_uuid}"
    headers = {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }
    
    client_config = {
        "clientId": "hueme-web",
        "enabled": True,
        "publicClient": True,
        "standardFlowEnabled": True,
        "directAccessGrantsEnabled": True,
        "rootUrl": "http://localhost:3002",
        "baseUrl": "http://localhost:3002",
        "redirectUris": [
            "http://localhost:3002/*",
            "http://localhost:3000/*",
            "http://localhost:5173/*"
        ],
        "webOrigins": [
            "http://localhost:3002",
            "http://localhost:3000", 
            "http://localhost:5173"
        ],
        "attributes": {
            "pkce.code.challenge.method": "S256"
        }
    }
    
    response = requests.put(url, headers=headers, json=client_config)
    return response.status_code == 204

def main():
    token = get_admin_token()
    if not token:
        print("Failed to get admin token")
        return
    
    client_uuid = get_client_id(token)
    if not client_uuid:
        print("Client not found")
        return
    
    if update_client(token, client_uuid):
        print("Client updated successfully with correct redirect URIs")
    else:
        print("Failed to update client")

if __name__ == "__main__":
    main()