import { Filter } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SessionCard } from "../components/SessionCard";
import { getPastSessions } from "../api/session.api";
import "../styles/pastSession.css";

export const PastSessionsPage: React.FC = () => {
  const [query, setQuery] = useState("");
  const [roleType, setRoleType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [daysRange, setDaysRange] = useState("");
  const [sortByScore, setSortByScore] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["past-sessions", roleType, difficulty, daysRange, sortByScore, page],
    queryFn: () => getPastSessions({
      roleType: roleType || undefined,
      difficulty: difficulty || undefined,
      daysRange: daysRange ? Number(daysRange) : undefined,
      sortByScore: (sortByScore || undefined) as "asc" | "desc" | undefined,
      page,
      limit: 10,
    }),
    staleTime: 60_000,
  });

  const sessions = (data?.sessions || []).filter((session: any) => {
    const search = query.trim().toLowerCase();
    return !search || [session.roleType, ...session.subjects, ...session.topics].join(" ").toLowerCase().includes(search);
  });

  return <div className="past-page container flexC gap4">
    <div className="flex justifyB alignC padY4">
      <div><h1 className="fL">Past Sessions</h1><p className="color2 fS">Review and analyze your previous interview performances.</p></div>
      <div className="flex gap2">
        <div className="icon-container1 flex borderM bg3 alignC justifyC bR6"><Filter color="#898989" size={20} /></div>
        <select aria-label="Sort sessions" value={sortByScore} onChange={(event) => { setSortByScore(event.target.value); setPage(1); }} className="bg2">
          <option value="">Newest First</option><option value="desc">Score: High to Low</option><option value="asc">Score: Low to High</option>
        </select>
      </div>
    </div>
    <div className="filters-bar flex justifyB padYB3 borderB">
      <div className="flexWrap gap3">
        <select aria-label="Role" value={roleType} onChange={(event) => { setRoleType(event.target.value); setPage(1); }} className="bg2"><option value="">All Roles</option><option value="frontend">Frontend</option><option value="backend">Backend</option><option value="fullstack">Fullstack</option><option value="dsa">DSA</option></select>
        <select aria-label="Difficulty" value={difficulty} onChange={(event) => { setDifficulty(event.target.value); setPage(1); }} className="bg2"><option value="">All Levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select>
        <select aria-label="Date range" value={daysRange} onChange={(event) => { setDaysRange(event.target.value); setPage(1); }} className="bg2"><option value="">All Time</option><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option></select>
      </div>
      <div className="pastSearchWrapper"><input type="text" placeholder="Search sessions..." value={query} onChange={(event) => setQuery(event.target.value)} className="input" /></div>
    </div>
    {isLoading ? <div role="status"><span className="loading-spinner" />Loading past sessions...</div> : isError ? <div role="alert">Could not load past sessions.</div> : sessions.length ? <div className="flexC gap4">{sessions.map((session: any) => <SessionCard key={session.interviewId} session={session} />)}</div> : <div className="color2">No sessions match these filters.</div>}
    {!!data?.pagination?.totalPages && data.pagination.totalPages > 1 && <div className="flex alignC justifyC gap3"><button className="btn-secondary padX3 padY1" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button><span>Page {page} of {data.pagination.totalPages}</span><button className="btn-secondary padX3 padY1" disabled={page >= data.pagination.totalPages} onClick={() => setPage((value) => value + 1)}>Next</button></div>}
  </div>;
};
