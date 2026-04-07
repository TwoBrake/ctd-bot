// Resources
import { ComponentType, type APIComponentInContainer } from "discord.js";

/* The watermark footer that is displayed across all container's across the application. */
export const watermark = () =>
  ({
    type: ComponentType.TextDisplay,
    content: `-# Super Cool Watermark | <t:${Math.floor(Date.now() / 1000)}:R>`
  }) satisfies APIComponentInContainer;
