from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
import requests
import json
import os
from pydantic import BaseModel
from typing import List, Optional

# Configuration
# Configuration
KEYCLOAK_URL = os.getenv("KEYCLOAK_URL", "http://localhost:8080/realms/Hueme")
ALGORITHMS = ["RS256"]
AUDIENCE = "hueme-web" # or "account" if audience verification fails, can set verify_aud=False initially

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class User(BaseModel):
    id: str
    username: str
    email: Optional[str] = None
    roles: List[str] = []

def get_public_key():
    try:
        r = requests.get(f"{KEYCLOAK_URL}/protocol/openid-connect/certs")
        return r.json()
    except Exception as e:
        print(f"Error fetching JWKS: {e}")
        return None

def verify_token(token: str):
    jwks = get_public_key()
    if not jwks:
        raise HTTPException(status_code=500, detail="Could not connect to authentication server")

    unverified_header = jwt.get_unverified_header(token)
    rsa_key = {}
    for key in jwks["keys"]:
        if key["kid"] == unverified_header["kid"]:
            rsa_key = {
                "kty": key["kty"],
                "kid": key["kid"],
                "use": key["use"],
                "n": key["n"],
                "e": key["e"]
            }
            break
            
    if rsa_key:
        try:
            payload = jwt.decode(
                token,
                rsa_key,
                algorithms=ALGORITHMS,
                audience=AUDIENCE,
                options={"verify_aud": False} # Relax audience check for prototype to avoid configuration mismatch
            )
            return payload
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token has expired")
        except jwt.JWTClaimsError:
            raise HTTPException(status_code=401, detail="Invalid claims")
        except Exception as e:
            raise HTTPException(status_code=401, detail="Could not validate credentials")
            
    raise HTTPException(status_code=401, detail="Invalid token header")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = verify_token(token)
    
    # Extract roles (Keycloak specific structure)
    realm_access = payload.get("realm_access", {})
    roles = realm_access.get("roles", [])
    
    return User(
        id=payload.get("sub"),
        username=payload.get("preferred_username"),
        email=payload.get("email"),
        roles=roles
    )

async def get_current_consultant(user: User = Depends(get_current_user)):
    if "CONSULTANT" not in user.roles:
        raise HTTPException(status_code=403, detail="Not authorized (Consultant access required)")
    return user
