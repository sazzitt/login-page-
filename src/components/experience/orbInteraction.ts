export type OrbFocusTarget = 'idle' | 'email' | 'password' | 'submit';
export type OrbAuthPhase = 'idle' | 'submitting' | 'success';

export interface OrbInteractionState {
  focusTarget: OrbFocusTarget;
  buttonHovered: boolean;
  buttonPressed: boolean;
  authPhase: OrbAuthPhase;
  hasValidationError: boolean;
}

export type PortalInteractionState = OrbInteractionState;

export const DEFAULT_ORB_INTERACTION: OrbInteractionState = {
  focusTarget: 'idle',
  buttonHovered: false,
  buttonPressed: false,
  authPhase: 'idle',
  hasValidationError: false,
};

export const DEFAULT_PORTAL_INTERACTION: PortalInteractionState =
  DEFAULT_ORB_INTERACTION;
