export interface AiFeatureToggles {
  buildChatEnabled: boolean;
  photoVerificationEnabled: boolean;
  newsGeneratorEnabled: boolean;
  careChatEnabled: boolean;
}

const currentFeatureToggles: AiFeatureToggles = {
  buildChatEnabled: true,
  photoVerificationEnabled: true,
  newsGeneratorEnabled: true,
  careChatEnabled: true,
};

/**
 * Returns active in-app admin feature toggles (stored in app state;
 * zero custom environment variables required).
 */
export function getAiFeatureToggles(): AiFeatureToggles {
  return { ...currentFeatureToggles };
}

/**
 * Updates in-app admin feature toggles at runtime.
 */
export function updateAiFeatureToggles(patch: Partial<AiFeatureToggles>): AiFeatureToggles {
  if (typeof patch.buildChatEnabled === 'boolean') {
    currentFeatureToggles.buildChatEnabled = patch.buildChatEnabled;
  }
  if (typeof patch.photoVerificationEnabled === 'boolean') {
    currentFeatureToggles.photoVerificationEnabled = patch.photoVerificationEnabled;
  }
  if (typeof patch.newsGeneratorEnabled === 'boolean') {
    currentFeatureToggles.newsGeneratorEnabled = patch.newsGeneratorEnabled;
  }
  if (typeof patch.careChatEnabled === 'boolean') {
    currentFeatureToggles.careChatEnabled = patch.careChatEnabled;
  }
  return { ...currentFeatureToggles };
}
