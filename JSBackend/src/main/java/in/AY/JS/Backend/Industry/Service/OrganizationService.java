package in.AY.JS.Backend.Industry.Service;

import java.io.IOException;
import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import in.AY.JS.Backend.Industry.payload.OrganizationAssignmentDetailsDto;
import in.AY.JS.Backend.Industry.payload.OrganizationDto;
import in.AY.JS.Backend.Industry.payload.OrganizationWorkDto;
import in.AY.JS.Backend.Problem.Payload.ProblemDto;
import in.AY.JS.Backend.Problem.Payload.ProjectTrackingDto;

public interface OrganizationService
{
	OrganizationDto registerNewUser(OrganizationDto org);

	OrganizationDto loginUser(OrganizationDto org);
	
	List<ProblemDto> getAllProblems();
	
	//add Work
	OrganizationWorkDto acceptProject(int problemId, int organizationId);
	
	//add image
	String addAssignmentImages(Long organizationWorkId, MultipartFile image) throws IOException;
	
	//get MyAssignment
	List<ProblemDto> getAllProject(int OrganizationId);
	
	List<ProjectTrackingDto> getAllProjectsForGovernment();
	
	//get assignmentSubmit
	OrganizationAssignmentDetailsDto getAssignmentDetails(Long organizationWorkId);

	void markAssignmentCompleted(Long organizationWorkId);
}