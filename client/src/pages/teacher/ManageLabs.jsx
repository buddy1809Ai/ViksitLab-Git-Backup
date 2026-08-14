import React, { useState } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Button from '../../components/common/Button';

const ManageLabs = () => {
  const params = new URLSearchParams(window.location.search);
  const labTitle = params.get('lab') || "Newton's 2nd Law - Section A";

  const [minForce, setMinForce] = useState(0.5);
  const [maxForce, setMaxForce] = useState(10.0);
  const [allowedModels, setAllowedModels] = useState({
    physics: true,
    chemistry: false,
    biology: false
  });

  const handleSaveSettings = (e) => {
    e.preventDefault();
    alert(`Settings saved for "${labTitle}"! Force limits: ${minForce}N to ${maxForce}N.`);
  };

  return (
    <div className="manage-labs-layout">
      <Navbar />
      <div className="manage-labs-container">
        <header className="manage-labs-header">
          <h2>Manage Lab: {labTitle}</h2>
          <Button variant="outline" onClick={() => window.location.href = '/teacher/dashboard'}>
            &larr; Return to Dashboard
          </Button>
        </header>

        <div className="manage-labs-content-grid">
          <form className="card settings-form" onSubmit={handleSaveSettings}>
            <h3>Simulation Constraints</h3>
            <p>Restrict variables and specify limits that students can configure during the live 3D session.</p>

            <div className="form-group">
              <label>Min Force Parameter (N)</label>
              <input 
                type="number" 
                step="0.1" 
                className="form-control"
                value={minForce} 
                onChange={(e) => setMinForce(parseFloat(e.target.value))} 
              />
            </div>

            <div className="form-group">
              <label>Max Force Parameter (N)</label>
              <input 
                type="number" 
                step="0.1" 
                className="form-control"
                value={maxForce} 
                onChange={(e) => setMaxForce(parseFloat(e.target.value))} 
              />
            </div>

            <div className="form-group checkbox-group">
              <label>Apparatus Visibility</label>
              <div className="checkbox-row">
                <input 
                  type="checkbox" 
                  id="physics" 
                  checked={allowedModels.physics} 
                  onChange={(e) => setAllowedModels({...allowedModels, physics: e.target.checked})} 
                />
                <label htmlFor="physics">Newtonian Cart (Physics)</label>
              </div>
              <div className="checkbox-row">
                <input 
                  type="checkbox" 
                  id="chemistry" 
                  checked={allowedModels.chemistry} 
                  onChange={(e) => setAllowedModels({...allowedModels, chemistry: e.target.checked})} 
                />
                <label htmlFor="chemistry">Buret / Indicator (Chemistry)</label>
              </div>
            </div>

            <Button type="submit" variant="primary">
              Save Simulation Profile
            </Button>
          </form>

          <div className="card active-submissions">
            <h3>Recent Submissions</h3>
            <ul className="submissions-list">
              <li>
                <div className="submission-student-info">
                  <strong>Sumair Izhaan</strong>
                  <span>Completed 10 mins ago &bull; Score: 92%</span>
                </div>
                <Button variant="outline" className="btn-sm">Review Report</Button>
              </li>
              <li>
                <div className="submission-student-info">
                  <strong>Alice Cooper</strong>
                  <span>Completed 1 hour ago &bull; Score: 78%</span>
                </div>
                <Button variant="outline" className="btn-sm">Review Report</Button>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ManageLabs;
