import express from 'express';
import pkg from 'agora-access-token';

const { RtcTokenBuilder, RtcRole } = pkg;

const router = express.Router();

const APP_ID = '0ca44e85f35b4aff86c5bc391add1930';  // Replace with your Agora App ID
const APP_CERTIFICATE = '2f3aa91c34f54e19af73dc5b3c4994f3';  // Replace with your Agora App Certificate

// POST /api/video/token
router.post('/token', (req, res) => {
    const { channelName, uid } = req.body;

    // Validate input: Ensure channelName and uid are provided
    if (!channelName || typeof channelName !== 'string' || channelName.trim() === '') {
        return res.status(400).json({
            success: false,
            message: 'A valid channel name is required'
        });
    }

    if (typeof uid !== 'number' || !Number.isInteger(uid)) {
        return res.status(400).json({
            success: false,
            message: 'UID must be a valid integer'
        });
    }

    const role = RtcRole.PUBLISHER; // Set the role to PUBLISHER for video/audio
    const expireTime = 3600; // Token expiry time in seconds (1 hour)
    const currentTime = Math.floor(Date.now() / 1000); // Get current time in seconds
    const privilegeExpireTime = currentTime + expireTime; // Set the privilege expiration time

    try {
        // Generate Agora token
        const token = RtcTokenBuilder.buildTokenWithUid(
            APP_ID,
            APP_CERTIFICATE,
            channelName,
            uid,
            role,
            privilegeExpireTime
        );

        // Log the generated token in a development environment
        if (process.env.NODE_ENV !== 'production') {
            console.log('Generated Token:', token);
        }

        // Send the generated token in the response
        return res.status(200).json({
            success: true,
            token,
            uid,
            appId: APP_ID,
            channelName,
        });
    } catch (error) {
        console.error('Error generating Agora token:', error);
        return res.status(500).json({
            success: false,
            message: 'Error generating token',
            error: error.message,
        });
    }
});

export default router;
