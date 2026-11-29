import { Link } from "react-router";

export function QuickActions() {
  return (
    <section className="dashboard-quick-actions">
     
        <Link to="/interview/setup">Practice Frontend interview <span>-&gt;</span></Link>
        <Link to="/interview/setup">Practice Backend interview <span>-&gt;</span></Link>
        <Link to="/interview/setup">Practice DSA <span>-&gt;</span></Link>
        <Link to="/past-sessions">View feedback history <span>-&gt;</span></Link>
      
    </section>
  );
}
