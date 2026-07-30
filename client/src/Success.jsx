import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'


function Success(){
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);
  useEffect(() => {
        let handle
        handle = setInterval(() => {
          setCountdown(prev => { if (prev<=1) { 
            navigate("/")
            clearInterval(handle); 
            return 0;} 
          return prev -1;})
            }, 1000)
        return () => {clearInterval(handle)}
            }
    , [])
return(
  <div> 
    <p>Order placed successfully!!</p>
    <Link to="/">Link to home</Link>
    <p>{`Redirecting to home in ${countdown} seconds`}</p>

    </div>)}

export default Success