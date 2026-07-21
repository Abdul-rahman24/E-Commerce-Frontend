// src/services/cognito.js
import { 
    CognitoUserPool, 
    CognitoUser, 
    AuthenticationDetails,
    CognitoUserAttribute 
  } from 'amazon-cognito-identity-js';
  
  const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID;
  const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
  
  const poolData = {
    UserPoolId: userPoolId || "ap-southeast-1_placeholder",
    ClientId: clientId || "placeholder_client_id",
  };
  
  const userPool = new CognitoUserPool(poolData);
  
  // Helper to strip invisible trailing spaces and enforce lowercase
  const cleanEmail = (email) => email.trim().toLowerCase();
  
  // 1. Register a new user
  export const signUpUser = (email, password) => {
    return new Promise((resolve, reject) => {
      const sanitizedEmail = cleanEmail(email);
      const attributeList = [
        new CognitoUserAttribute({ Name: 'email', Value: sanitizedEmail })
      ];
  
      userPool.signUp(sanitizedEmail, password, attributeList, null, (err, result) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(result.user);
      });
    });
  };
  
  // 2. Verify 6-digit OTP code sent to email
  export const confirmOtp = (email, code) => {
    return new Promise((resolve, reject) => {
      const sanitizedEmail = cleanEmail(email);
      const userData = { Username: sanitizedEmail, Pool: userPool };
      const cognitoUser = new CognitoUser(userData);
  
      cognitoUser.confirmRegistration(code.trim(), true, (err, result) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(result);
      });
    });
  };
  
  // 3. Sign in existing user (Using Direct SSL Auth to bypass the SRP Math Bug!)
export const signInUser = (email, password) => {
    return new Promise((resolve, reject) => {
      const sanitizedEmail = cleanEmail(email);
      
      const authenticationDetails = new AuthenticationDetails({
        Username: sanitizedEmail,
        Password: password,
      });
  
      const userData = { Username: sanitizedEmail, Pool: userPool };
      const cognitoUser = new CognitoUser(userData);
  
      // 💡 THE MAGIC FIX: Force Direct SSL Password Authentication!
      cognitoUser.setAuthenticationFlowType('USER_PASSWORD_AUTH');
  
      cognitoUser.authenticateUser(authenticationDetails, {
        onSuccess: (result) => resolve(result),
        onFailure: (err) => reject(err),
      });
    });
  };
  
  // 4. Sign out
  export const signOutUser = () => {
    const cognitoUser = userPool.getCurrentUser();
    if (cognitoUser) {
      cognitoUser.signOut();
    }
  };
  
  // 5. Get current authenticated user UUID (sub)
  export const getCurrentAuthUser = () => {
    return new Promise((resolve) => {
      const cognitoUser = userPool.getCurrentUser();
      if (!cognitoUser) {
        resolve(null);
        return;
      }
  
      cognitoUser.getSession((err, session) => {
        if (err || !session.isValid()) {
          resolve(null);
          return;
        }
  
        cognitoUser.getUserAttributes((err, attributes) => {
          if (err) {
            resolve(null);
            return;
          }
          
          const subAttribute = attributes.find(attr => attr.getName() === 'sub');
          const emailAttribute = attributes.find(attr => attr.getName() === 'email');
  
          resolve({
            userId: subAttribute ? subAttribute.getValue() : cognitoUser.getUsername(),
            email: emailAttribute ? emailAttribute.getValue() : cognitoUser.getUsername(),
            session: session
          });
        });
      });
    });
  };

  