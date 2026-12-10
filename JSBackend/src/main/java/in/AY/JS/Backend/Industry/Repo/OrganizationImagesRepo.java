package in.AY.JS.Backend.Industry.Repo;

import org.springframework.data.jpa.repository.JpaRepository;

import in.AY.JS.Backend.Industry.Entity.OrganizationImages;

public interface OrganizationImagesRepo extends JpaRepository<OrganizationImages, Long>
{
	boolean existsByOrganizationWork_Organization_Id(int organizationId);
	boolean existsByOrganizationWork_Id(Long organizationWorkId);
}
