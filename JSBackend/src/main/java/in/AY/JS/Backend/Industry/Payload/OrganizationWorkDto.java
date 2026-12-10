package in.AY.JS.Backend.Industry.payload;

import in.AY.JS.Backend.Industry.Entity.Organization;
import in.AY.JS.Backend.Problem.Entity.Problem;

public class OrganizationWorkDto 
{
	private Long id;

    private Problem problem;

    private Organization organization;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Problem getProblem() {
		return problem;
	}

	public void setProblem(Problem problem) {
		this.problem = problem;
	}

	public Organization getOrganization() {
		return organization;
	}

	public void setOrganization(Organization organization) {
		this.organization = organization;
	}
}
