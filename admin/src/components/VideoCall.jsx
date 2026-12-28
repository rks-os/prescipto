// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from 'react';
import { createClient, createMicrophoneAndCameraTracks } from 'agora-rtc-sdk-ng';

const APP_ID = import.meta.env.VITE_AGORA_APP_ID;

const VideoCall = ({ role, channelName, token, uid, isVideo }) => {
    const [localTracks, setLocalTracks] = useState([]);
    const [remoteUsers, setRemoteUsers] = useState([]);
    const [client, setClient] = useState(null);

    // ✅ END CALL FUNCTION
    const endCall = async () => {
        try {
            localTracks.forEach((track) => {
                track.stop();
                track.close();
            });

            if (client) {
                await client.leave();
            }

            setLocalTracks([]);
            setRemoteUsers([]);
            setClient(null);
            console.log("📞 Call ended");
        } catch (err) {
            console.error("❌ Error ending call:", err);
        }
    };

    // ✅ INIT AGORA ON MOUNT
    useEffect(() => {
        let isMounted = true;

        const initAgora = async () => {
            console.log("👉 Received props in VideoCall:", { channelName, uid, token });

            if (!channelName || !uid || !token || !role) {
                console.error("❌ Missing channelName, uid, token, or role");
                return;
            }

            const agoraClient = createClient({ mode: 'rtc', codec: 'vp8' });
            setClient(agoraClient);

            try {
                await agoraClient.join(APP_ID, channelName, token, uid);

                const [microphoneTrack, cameraTrack] = await createMicrophoneAndCameraTracks();
                if (isMounted) {
                    setLocalTracks([microphoneTrack, cameraTrack]);
                }

                await agoraClient.publish([microphoneTrack, cameraTrack]);

                agoraClient.on('user-published', async (user, mediaType) => {
                    await agoraClient.subscribe(user, mediaType);
                    if (isMounted) {
                        setRemoteUsers((prevUsers) => {
                            if (prevUsers.find((u) => u.uid === user.uid)) return prevUsers;
                            return [...prevUsers, user];
                        });
                    }
                });

                agoraClient.on('user-unpublished', (user) => {
                    if (isMounted) {
                        setRemoteUsers((prevUsers) =>
                            prevUsers.filter((remoteUser) => remoteUser.uid !== user.uid)
                        );
                    }
                });
            } catch (error) {
                console.error("Error joining channel:", error);
            }
        };

        if (channelName && uid && token && role) {
            initAgora();
        }

        return () => {
            isMounted = false;
            endCall();
        };
    }, [channelName, token, uid, role]);

    // ✅ AUTO END CALL IF isVideo IS FALSE
    useEffect(() => {
        if (!isVideo) {
            endCall();
        }
    }, [isVideo]);

    return (
        <div className="flex h-full relative">
            {/* ✅ END CALL BUTTON */}
            <button
                onClick={endCall}
                className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 z-50"
            >
                End Call
            </button>

            {/* Client Video */}
            {role === 'client' && (
                <div className="flex-1 p-4">
                    <div className="relative w-full h-full">
                        <div className="absolute top-0 left-0 w-full h-full">
                            <video
                                autoPlay
                                playsInline
                                ref={(el) => {
                                    if (el && localTracks[1]) {
                                        localTracks[1].play(el);
                                    }
                                }}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Doctor Video */}
            {role === 'doctor' && (
                <div className="flex-1 p-4">
                    <div className="relative w-full h-full">
                        <div className="absolute top-0 right-0 w-full h-full">
                            <video
                                autoPlay
                                playsInline
                                ref={(el) => {
                                    if (el && localTracks[1]) {
                                        localTracks[1].play(el);
                                    }
                                }}
                                className="w-full h-[400px] object-cover"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Remote User Videos */}
            {remoteUsers.map((user) => (
                <div key={user.uid} className="flex-1 p-4">
                    <div className="relative w-full h-full">
                        <div className="absolute top-0 left-0 w-full h-full ">
                            <video
                                autoPlay
                                playsInline
                                ref={(el) => {
                                    if (el && user.videoTrack) {
                                        user.videoTrack.play(el);
                                    }
                                }}
                                className="w-full h-[400px] object-cover"
                            />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default VideoCall;
