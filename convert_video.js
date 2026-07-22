const ffmpeg = require('fluent-ffmpeg');
const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

const inputPath = 'C:/Users/Acer/.gemini/antigravity-ide/brain/3f14688e-16e2-4cf5-b05d-7c746b792662/sentinel_dashboard_verify_1784728106660.webp';
const outputPath = 'C:/Users/Acer/Desktop/ET_SUBS/sentinel_demo.mp4';

console.log('Starting conversion to MP4...');

ffmpeg(inputPath)
  .output(outputPath)
  .on('end', () => {
    console.log('Conversion finished successfully!');
    console.log(`Video saved to: ${outputPath}`);
  })
  .on('error', (err) => {
    console.error('Error during conversion:', err);
  })
  .run();
