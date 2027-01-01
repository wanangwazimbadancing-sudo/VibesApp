import { useEffect, useState } from "react";
import { Image } from "expo-image";
import { createVideoPlayer } from "expo-video";

const thumbnailCache = new Map();

const getVideoThumbnail = (videoUrl) => {
  const cachedThumbnail = thumbnailCache.get(videoUrl);
  if (cachedThumbnail) return cachedThumbnail;

  const thumbnailPromise = (async () => {
    const player = createVideoPlayer(videoUrl);
    try {
      const [thumbnail] = await player.generateThumbnailsAsync(3, {
        maxWidth: 480,
      });
      return thumbnail || null;
    } finally {
      player.release();
    }
  })().catch((error) => {
    console.error("Failed to generate video cover at 3 seconds:", error);
    thumbnailCache.delete(videoUrl);
    return null;
  });

  thumbnailCache.set(videoUrl, thumbnailPromise);
  return thumbnailPromise;
};

export default function VideoCoverImage({ videoUrl, coverUrl, style }) {
  const [generatedCover, setGeneratedCover] = useState({
    videoUrl: null,
    image: null,
  });
  const coverImage =
    coverUrl ||
    (generatedCover.videoUrl === videoUrl ? generatedCover.image : null);

  useEffect(() => {
    if (coverUrl || !videoUrl) return undefined;

    let isActive = true;
    getVideoThumbnail(videoUrl).then((image) => {
      if (isActive) setGeneratedCover({ videoUrl, image });
    });

    return () => {
      isActive = false;
    };
  }, [coverUrl, videoUrl]);

  if (!coverImage) return null;

  return (
    <Image
      source={typeof coverImage === "string" ? { uri: coverImage } : coverImage}
      style={style}
      contentFit="cover"
    />
  );
}
