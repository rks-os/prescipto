import React, { useContext, useEffect, useState } from 'react';
import { DoctorContext } from '../../context/DoctorContext';
import { AppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';
import VideoCall from '../../components/VideoCall.jsx'; // Import the VideoCall component

const DoctorDashboard = () => {
  const { dToken, dashData, getDashData, cancelAppointment, completeAppointment } = useContext(DoctorContext);
  const { slotDateFormat, currency } = useContext(AppContext);

  const [token, setToken] = useState(null);
  const [video, setVideo] = useState(false);
  const [channelName] = useState('video-channel-doctor'); // Static for now
  const [uid] = useState(Math.floor(Math.random() * 100000)); // Generate a random UID

  useEffect(() => {
    if (dToken) {
      getDashData();
      fetchAgoraToken(); // Fetch Agora Token after getting the data
    }
  }, [dToken]);

  // Fetch Agora Token
  const fetchAgoraToken = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/video/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${dToken}`,
        },
        body: JSON.stringify({
          channelName: channelName,
          uid: uid,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setToken(data.token); // Store the token in the state
    } catch (error) {
      console.error('Error fetching Agora token:', error.message);
    }
  };

  return dashData && (
      <div className="m-5">
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all">
            <img className="w-14" src={assets.earning_icon} alt="" />
            <div>
              <p className="text-xl font-semibold text-gray-600">{currency} {dashData.earnings}</p>
              <p className="text-gray-400">Earnings</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all">
            <img className="w-14" src={assets.appointments_icon} alt="" />
            <div>
              <p className="text-xl font-semibold text-gray-600">{dashData.appointments}</p>
              <p className="text-gray-400">Appointments</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all">
            <img className="w-14" src={assets.patients_icon} alt="" />
            <div>
              <p className="text-xl font-semibold text-gray-600">{dashData.patients}</p>
              <p className="text-gray-400">Patients</p>
            </div>
          </div>
        </div>

        {/* Video Call Section */}
        <div className="mt-5 bg-white p-4 rounded shadow">
          <div className="flex">
          <h2 onClick={()=>setVideo(true)} className="text-xl font-semibold mb-4">Video Call</h2>
            {
              video &&
          <div onClick={()=>setVideo(false)} className="cursor-pointer items-center ms-auto">x</div>
            }
          </div>
          {video ? token ? (
              <VideoCall role="doctor" channelName={channelName} token={token} uid={uid} isVideo={video} />
          ) : (
              <p className="text-gray-500">Initializing video call...</p>
          ) :null  }

        </div>


        <div className="bg-white">
          <div className="flex items-center gap-2.5 px-4 py-4 mt-10 rounded-t border">
            <img src={assets.list_icon} alt="" />
            <p className="font-semibold">Latest Bookings</p>
          </div>

          <div className="pt-4 border border-t-0">
            {dashData.latestAppointments.slice(0, 5).map((item, index) => (
                <div className="flex items-center px-6 py-3 gap-3 hover:bg-gray-100" key={index}>
                  <img className="rounded-full w-10" src={item.userData.image} alt="" />
                  <div className="flex-1 text-sm">
                    <p className="text-gray-800 font-medium">{item.userData.name}</p>
                    <p className="text-gray-600">Booking on {slotDateFormat(item.slotDate)}</p>
                  </div>
                  {item.cancelled ? (
                      <p className="text-red-400 text-xs font-medium">Cancelled</p>
                  ) : item.isCompleted ? (
                      <p className="text-green-500 text-xs font-medium">Completed</p>
                  ) : (
                      <div className="flex">
                        <img onClick={() => cancelAppointment(item._id)} className="w-10 cursor-pointer" src={assets.cancel_icon} alt="" />
                        <img onClick={() => completeAppointment(item._id)} className="w-10 cursor-pointer" src={assets.tick_icon} alt="" />
                      </div>
                  )}
                </div>
            ))}
          </div>
        </div>
      </div>
  );
};

export default DoctorDashboard;
