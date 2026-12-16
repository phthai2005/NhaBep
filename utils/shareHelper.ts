import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { Share } from 'react-native';

import { Recipe } from '@/types/recipe';

const WEB_SHARE_BASE_URL = 'https://bepnha.app/recipe';

/**
 * Create an Expo deep link pointing directly to a recipe detail screen
 * (e.g., `bepnhaapp://recipe/pho-bo-ha-noi`).
 */
export function createRecipeDeepLink(recipeId: string): string {
  return Linking.createURL(`/recipe/${encodeURIComponent(recipeId)}`);
}

/**
 * Create a shareable universal web fallback URL for QR codes & external sharing.
 */
export function createRecipeWebLink(recipeId: string): string {
  return `${WEB_SHARE_BASE_URL}/${encodeURIComponent(recipeId)}`;
}

/**
 * Parse a deep link or web URL to extract a recipe ID if present.
 */
export function parseRecipeIdFromUrl(url: string): string | null {
  try {
    const parsed = Linking.parse(url);
    const path = parsed.path ?? '';
    const match = path.match(/^\/?recipe\/([^/?#]+)/i);
    if (match?.[1]) {
      return decodeURIComponent(match[1]);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Build a friendly Vietnamese share message containing recipe info and deep link.
 */
export function buildShareMessage(recipe: Recipe): string {
  const deepLink = createRecipeDeepLink(recipe.id);
  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return [
    `🍲 ${recipe.title}`,
    `⏱ ${totalMinutes} phút • 👥 ${recipe.servings} người ăn • 🔥 ${recipe.difficulty}`,
    recipe.description,
    '',
    `Xem công thức trên Bếp Nhà: ${deepLink}`,
  ].join('\n');
}

/**
 * Open the native OS share sheet for a recipe.
 */
export async function shareRecipe(recipe: Recipe): Promise<boolean> {
  const deepLink = createRecipeDeepLink(recipe.id);
  const message = buildShareMessage(recipe);

  try {
    const result = await Share.share({
      title: recipe.title,
      message,
      url: deepLink,
    });
    return result.action === Share.sharedAction;
  } catch {
    return false;
  }
}

/**
 * Copy a recipe's deep link to the device clipboard.
 */
export async function copyRecipeLink(recipeId: string): Promise<string> {
  const deepLink = createRecipeDeepLink(recipeId);
  await Clipboard.setStringAsync(deepLink);
  return deepLink;
}
