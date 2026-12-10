package in.AY.JS.Backend.Industry.Repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import in.AY.JS.Backend.Industry.Entity.Organization;
import in.AY.JS.Backend.Industry.Entity.OrganizationWork;

public interface OrganizationWorkRepo extends JpaRepository<OrganizationWork, Long>
{
	boolean existsByProblem_Id(int problem_id);
	
	List<OrganizationWork> findByOrganization_IdAndProblem_AcquiredTrue(int organizationId);
	
	@Query("""
	        SELECT ow
	        FROM OrganizationWork ow
	        JOIN FETCH ow.problem p
	        JOIN FETCH ow.organization o
	        LEFT JOIN FETCH p.category
	        ORDER BY ow.id DESC
	    """)
	    List<OrganizationWork> findAllForProjectTracking();

	@Query("""
		    SELECT DISTINCT ow
		    FROM OrganizationWork ow
		    JOIN FETCH ow.problem p
		    JOIN FETCH ow.organization o
		    LEFT JOIN FETCH p.category
		    LEFT JOIN FETCH ow.images
		    WHERE ow.id = :organizationWorkId
		    """)
		Optional<OrganizationWork> findDetailsById(
		    @Param("organizationWorkId") Long organizationWorkId
		);
}
 