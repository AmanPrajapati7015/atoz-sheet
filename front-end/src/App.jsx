import { use, useEffect, useState } from 'react'
import { GoogleOAuthProvider } from '@react-oauth/google'
import axios from 'axios'
import './App.css'

import Category from './Category'
import Navbar from './Navbar';
import Stats from './Stats';
import LoadingLink from './assets/loading.gif';


function App() {
  const [problems, setProblems] = useState({});
  const [isDone, setIsDone] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || {});

  async function fetchProblems(fatchAll = true) {
    setLoading(true);
    const fetchUrl = fatchAll ? '/api/all' : '/api/random';

    const response = await axios.get(fetchUrl);
    try {
      if (user.token) {
        const statusResponse = await axios.get('/api/status', {
          headers: {
            'Authorization': `Bearer ${user.token}`
          }
        });
        setIsDone(statusResponse.data);
      }
      else {
        setIsDone(Array.from({ length: 456 }, () => false));
      }
    }
    catch (error) {
      setUser({});
      localStorage.removeItem('user');
    }


    let problemList = [
      //cat_id,
      //cat_name,
      //problems: []
    ];

    if (fatchAll) {
      for (let i = 0; i < response.data.length; i++) {
        const problem = response.data[i];
        problemList[problem.cat_id] = problemList[problem.cat_id] || { "cat_id": problem.cat_id, "cat_name": problem.cat_name, "problems": [] };
        problemList[problem.cat_id].problems.push(problem);
      }
    }
    else {
      for (let i = 0; i < response.data.length; i++) {
        const problem = response.data[i];
        problemList[0] = problemList[0] || { "cat_id": problem.cat_id, "cat_name": 'unknown', "problems": [] };
        problemList[0].problems.push(problem);
      }
    }
    console.table(problemList);


    setProblems(problemList);
    // setLoading(false);
  }

  useEffect(() => {
    (async function () {
      await fetchProblems(true);
    })()

  }, [user]);

  let totalCount = 0;
  let doneCount = 0;
  for (let id in problems) {
    totalCount += problems[id].problems.length;
    for (let problem of problems[id].problems) {
      if (isDone[problem.problem_no]) {
        doneCount++;
      }
    }
  }


  return (

    <>
      <GoogleOAuthProvider clientId="489174821827-3q7pg44jekajjr4ildqr86l4kcafnl0n.apps.googleusercontent.com">
        <Navbar user={user} setUser={setUser} />
      </GoogleOAuthProvider>

      {loading ? 



      <div className='bg-[#000000] text-white flex justify-center items-center h-[100vh]'>
        <img src={LoadingLink} alt="Loading..." />
      </div> 
      
      
      :
        <div className='bg-[#202225] text-white'>

          <div className='hero p-5'>
            <div className='max-w-[1300px] m-auto mb-[50px] flex items-center flex-col gap-4'>
              <h1 className='text-xl font-bold'>Problem List</h1>
              <h2 className='text-2xl font-bold' >
                {doneCount} / {totalCount}
              </h2>
              <div className='status w-full' style={{ height: '15px' }}>
                <div className='green' style={{ flex: doneCount }}></div>
                <div className='remaining' style={{ flex: totalCount - doneCount }}></div>
              </div>
              <div className='flex gap-5 self-end'>
                <button className='btn' onClick={() => { fetchProblems(false) }}>Random</button>
                <button className='btn' onClick={() => { fetchProblems(true) }}>All</button>
              </div>
            </div>


            <div className='content max-w-[1300px] m-auto  flex gap-4'  >

              <div className='left  flex-1 '>

                <div className='Problem List'>
                  {problems.map((category, index) => (
                    <Category key={index} category={category} isDone={isDone} setIsDone={setIsDone} user={user} />
                  ))}
                </div>
              </div>

              <div className="right w-[250px]">
                <Stats isDone={isDone} problems={problems} />
              </div>

            </div>
          </div>
        </div>}
    </>
  )
}


export default App