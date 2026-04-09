// Resources
import type { OAuthResult, OAuthParameters, Nullable } from "../types";

/* A helper class for handling OAuth states. */
class OAuth {
  constructor(
    protected readonly clientId: string,
    protected readonly clientSecret: string,
    public readonly redirectUri: string
  ) {}
}

/* A helper class for handling Roblox OAuth states. */
export class RobloxOAuth extends OAuth {
  public getAuthorizationUrl(state: string, scope: string): string {
    return createOAuthURL("https://apis.roblox.com/oauth/v1/authorize", {
      client_id: this.clientId,
      response_type: "code",
      redirect_uri: this.redirectUri,
      scope,
      state
    });
  }

  public async exchange(code: string): Promise<Nullable<OAuthResult>> {
    try {
      const response = await fetch("https://apis.roblox.com/oauth/v1/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: this.redirectUri,
          client_id: this.clientId,
          client_secret: this.clientSecret
        })
      });

      if (!response.ok) return null;
      return (await response.json()) as OAuthResult;
    } catch {
      return null;
    }
  }
}

/* A helper class for handling Discord OAuth states. */
export class DiscordOAuth extends OAuth {
  public getAuthorizationUrl(state: string, scope: string): string {
    return createOAuthURL("https://discord.com/oauth2/authorize", {
      client_id: this.clientId,
      response_type: "code",
      redirect_uri: this.redirectUri,
      scope,
      state
    });
  }

  /* Handles the exchange between the client and the OAuth result. */
  public async exchange(code: string): Promise<Nullable<OAuthResult>> {
    try {
      const response = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: this.redirectUri,
          client_id: this.clientId,
          client_secret: this.clientSecret
        })
      });

      if (!response.ok) return null;
      return (await response.json()) as OAuthResult;
    } catch {
      return null;
    }
  }
}

function createOAuthURL(base: string, params: OAuthParameters): string {
  const query = new URLSearchParams(params);

  return `${base}?${query.toString()}`;
}
