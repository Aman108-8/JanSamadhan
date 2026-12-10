package in.AY.JS.Backend.Problem.Repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import in.AY.JS.Backend.Problem.Entity.Problem;
import in.AY.JS.Backend.Problem.Entity.ProblemReport;

public interface problemRepo extends JpaRepository<Problem, Integer> {

    List<Problem> findByCategory_NameIgnoreCase(String categoryName);

    /*
     * Get problems reported by a particular citizen.
     *
     * Problem
     *   -> ProblemReport
     *       -> User
     */
    List<Problem> findByReports_User_Id(int userId);
    
    @Query("SELECT p FROM ProblemReport p WHERE p.status = :status")
    List<ProblemReport> findByStatus(String status);
    
    @Query("SELECT DISTINCT p FROM Problem p JOIN p.reports r WHERE r.status = :status")
    List<Problem> findProblemsWithReportStatus(@Param("status") String status);

}