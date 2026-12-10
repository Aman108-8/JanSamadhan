package in.AY.JS.Backend.Industry.Repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import in.AY.JS.Backend.Problem.Entity.Problem;
import in.AY.JS.Backend.Industry.Entity.Organization;

public interface OrganizationRepo extends JpaRepository<Organization, Integer>{
	boolean existsByEmail(String email);
	
	Optional<Organization> findByEmail(String email);
	
	//List<Problem> findByReport_Status(String status);
}
