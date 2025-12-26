#!/usr/bin/env python3
import requests
import json
import time

# Keycloak configuration
KEYCLOAK_URL = "http://localhost:8090"
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin"
REALM_NAME = "Hueme"

def get_admin_token():
    """Get admin access token"""
    url = f"{KEYCLOAK_URL}/realms/master/protocol/openid-connect/token"
    data = {
        'client_id': 'admin-cli',
        'username': ADMIN_USERNAME,
        'password': ADMIN_PASSWORD,
        'grant_type': 'password'
    }
    
    response = requests.post(url, data=data)
    if response.status_code == 200:
        return response.json()['access_token']
    else:
        print(f"Failed to get admin token: {response.status_code}")
        print(response.text)
        return None

def create_realm(token):
    """Create Hueme realm"""
    url = f"{KEYCLOAK_URL}/admin/realms"
    headers = {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }
    
    realm_config = {
        "realm": REALM_NAME,
        "enabled": True,
        "displayName": "HueMe Application",
        "registrationAllowed": True,
        "loginWithEmailAllowed": True,
        "duplicateEmailsAllowed": False,
        "resetPasswordAllowed": True,
        "editUsernameAllowed": True,
        "bruteForceProtected": True
    }
    
    response = requests.post(url, headers=headers, json=realm_config)
    if response.status_code == 201:
        print(f"Realm '{REALM_NAME}' created successfully")
        return True
    elif response.status_code == 409:
        print(f"Realm '{REALM_NAME}' already exists")
        return True
    else:
        print(f"Failed to create realm: {response.status_code}")
        print(response.text)
        return False

def create_client(token):
    """Create hueme-web client"""
    url = f"{KEYCLOAK_URL}/admin/realms/{REALM_NAME}/clients"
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
            "http://localhost:3000/*"
        ],
        "webOrigins": [
            "+"
        ],
        "attributes": {
            "pkce.code.challenge.method": "S256"
        }
    }
    
    response = requests.post(url, headers=headers, json=client_config)
    if response.status_code == 201:
        print("Client 'hueme-web' created successfully")
        return True
    elif response.status_code == 409:
        print("Client 'hueme-web' already exists")
        return True
    else:
        print(f"Failed to create client: {response.status_code}")
        print(response.text)
        return False

def main():
    print("Setting up Keycloak for HueMe...")
    
    # Wait for Keycloak to be ready
    print("Waiting for Keycloak to be ready...")
    time.sleep(5)
    
    # Get admin token
    token = get_admin_token()
    if not token:
        print("Failed to get admin token")
        return
    
    # Create realm
    if not create_realm(token):
        print("Failed to create realm")
        return
    
    # Create client
    if not create_client(token):
        print("Failed to create client")
        return
    
    print("\nKeycloak setup completed successfully!")
    print(f"Realm: {REALM_NAME}")
    print(f"Client: hueme-web")
    print(f"Admin Console: {KEYCLOAK_URL}/admin")
    print(f"Username: {ADMIN_USERNAME}")
    print(f"Password: {ADMIN_PASSWORD}")

if __name__ == "__main__":
    main()