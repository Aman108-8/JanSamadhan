package in.AY.JS.Backend.Industry.Impl;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import in.AY.JS.Backend.Exception.ApiException;
import in.AY.JS.Backend.Exception.ResourceNotFoundException;
import in.AY.JS.Backend.Industry.Entity.Organization;
import in.AY.JS.Backend.Industry.Entity.OrganizationImages;
import in.AY.JS.Backend.Industry.Entity.OrganizationWork;
import in.AY.JS.Backend.Industry.Repo.OrganizationImagesRepo;
import in.AY.JS.Backend.Industry.Repo.OrganizationRepo;
import in.AY.JS.Backend.Industry.Repo.OrganizationWorkRepo;
import in.AY.JS.Backend.Industry.Service.OrganizationService;
import in.AY.JS.Backend.Industry.payload.OrganizationAssignmentDetailsDto;
import in.AY.JS.Backend.Industry.payload.OrganizationDto;
import in.AY.JS.Backend.Industry.payload.OrganizationWorkDto;
import in.AY.JS.Backend.Problem.Entity.Problem;
import in.AY.JS.Backend.Problem.Payload.ProblemDto;
import in.AY.JS.Backend.Problem.Payload.ProjectTrackingDto;
import in.AY.JS.Backend.Problem.Repo.problemRepo;
import in.AY.JS.Backend.Problem.Service.FileImageService;
import jakarta.transaction.Transactional;

@Service
public class OrganizationImpl implements OrganizationService
{
	@Autowired
	OrganizationRepo or;
	
	@Autowired
	OrganizationImagesRepo oir;
	
	@Autowired
	OrganizationWorkRepo owr;
	
	
	@Autowired
    private problemRepo problemRepo;

	@Autowired
	private ModelMapper modelMapper;
	
	@Autowired
    private FileImageService fileImageService;
	
	@Value("${project.industry.uploads}")
    private String imagesPath;
	
	@Override
	public OrganizationDto registerNewUser(OrganizationDto orgDto) 
	{
		Organization org = this.modelMapper.map(orgDto, Organization.class);
		if(or.existsByEmail(org.getEmail())) {
			throw new ApiException("Email already exist");
		}
		
		Organization newOrg = or.save(org);
		return this.modelMapper.map(newOrg, OrganizationDto.class);
	}

	@Override
	public OrganizationDto loginUser(OrganizationDto orgDto) {
		Organization o = this.or.findByEmail(orgDto.getEmail())
	            .orElseThrow(() ->
	                    new ResourceNotFoundException(
	                            "Organization",
	                            "Email",
	                            orgDto.getEmail()
	                    )
	            );

	    if (!orgDto.getPassword().equals(o.getPassword())) 
	    {
	    	throw new ApiException("Invalid email or password");
	    }

	    return this.modelMapper.map(o, OrganizationDto.class);
	}

	/*@Override
    public List<ProblemDto> getAllProblems() {

        return orgProblemReport.findByStatus("ACCEPTED")
                .stream()
                .map(problem -> modelMapper.map(problem, ProblemDto.class))
                .collect(Collectors.toList());
    }*/
	
	@Override
	public List<ProblemDto> getAllProblems() 
	{
	    return problemRepo.findProblemsWithReportStatus("ACCEPTED")
	            .stream()
	            .map(this::toProblemDto)
	            .collect(Collectors.toList());
	}

	private ProblemDto toProblemDto(Problem p) 
	{
	    ProblemDto dto = new ProblemDto();
	    dto.setId(p.getId());
	    dto.setTitle(p.getTitle());
	    dto.setCategory(p.getCategory());
	    dto.setCategoryId(p.getCategory() != null ? p.getCategory().getId() : 0);
	    dto.setDistrict(p.getDistrict());
	    dto.setBlock(p.getBlock());
	    dto.setVillage(p.getVillage());
	    dto.setDescription(p.getDescription());
	    dto.setAddress(p.getAddress());
	    dto.setLatitude(p.getLatitude());
	    dto.setLongitude(p.getLongitude());
	    dto.setCreatedAt(p.getCreatedAt());
	    dto.setAcquired(p.isAcquired());
	    
	    return dto;
	}

	@Override
	public List<ProblemDto> getAllProject(int organizationId) {
		return owr.findByOrganization_IdAndProblem_AcquiredTrue(organizationId)
				.stream()
				.map(assignment -> {
					ProblemDto dto = toProblemDto(assignment.getProblem());
					dto.setOrganizationWorkId(assignment.getId());
					dto.setCompleted(assignment.isCompleted());
					return dto;
				})
				.collect(Collectors.toList());
	}

	@Transactional
	@Override
	public OrganizationWorkDto acceptProject(int organizationId, int problemId) 
	{
		//Organization org = this.modelMapper.map(orgDto, Organization.class);
		if(owr.existsByProblem_Id(problemId))
		{
			throw new ApiException("someone has already accepted this challenge");
			
		}
		
		Problem prob = problemRepo.findById(problemId)
	            .orElseThrow(() -> new ApiException("Problem not found"));
		
		prob.setAcquired(true);
		problemRepo.save(prob);
		
		Organization org = or.findById(organizationId)
	            .orElseThrow(() -> new ApiException("Organization not found"));

		OrganizationWork work = new OrganizationWork();
		work.setProblem(prob);
		work.setOrganization(org);
		
		OrganizationWork savedWork = owr.save(work);
		
		return modelMapper.map(savedWork, OrganizationWorkDto.class);
	}

	@Override
	public String addAssignmentImages(Long organizationWorkId, MultipartFile image) throws IOException {
		if (image == null || image.isEmpty()) {
            throw new IllegalArgumentException(
                    "Image file must not be empty"
            );
        }

		OrganizationWork organizationWork = owr.findById(organizationWorkId)
				.orElseThrow(() -> new ResourceNotFoundException(
						"OrganizationWork",
						"id",
						String.valueOf(organizationWorkId)));
		
		String fileName =
                fileImageService.UploadImage(imagesPath, image);

		OrganizationImages orgImg = new OrganizationImages();
		orgImg.setImagePath(fileName);
		orgImg.setOrganizationWork(organizationWork);
		
		oir.save(orgImg);
		return fileName;
	}
	
	@Override
	public List<ProjectTrackingDto> getAllProjectsForGovernment() {

	    return owr.findAllForProjectTracking()
	            .stream()
	            .map(work -> {

	                ProjectTrackingDto dto = new ProjectTrackingDto();

	                var problem = work.getProblem();
	                var organization = work.getOrganization();

	                dto.setOrganizationWorkId(work.getId());
	                dto.setProblemId(problem.getId());
	                dto.setTitle(problem.getTitle());

	                dto.setCategory(
	                    problem.getCategory() != null
	                        ? problem.getCategory().getName()
	                        : "Uncategorized"
	                );

	                dto.setDistrict(problem.getDistrict());
	                dto.setVillage(problem.getVillage());
	                dto.setAddress(problem.getAddress());

	                dto.setCompanyName(organization.getCompanyName());

	                dto.setProjectStatus(
	                    work.isCompleted() ? "Completed" : "In Progress"
	                );

	                return dto;
	            })
	            .collect(Collectors.toList());
	}

	@Override
	public OrganizationAssignmentDetailsDto getAssignmentDetails(Long organizationWorkId) 
	{
		OrganizationWork orgWork = owr.findDetailsById(organizationWorkId)
				.orElseThrow(() -> new ResourceNotFoundException(
						"OrganizationWork",
						"id",
						String.valueOf(organizationWorkId)));

		Problem problem = orgWork.getProblem();
		OrganizationAssignmentDetailsDto details = new OrganizationAssignmentDetailsDto();
		
		details.setOrganizationWorkId(orgWork.getId());
		details.setProblemId(problem.getId());
		details.setTitle(problem.getTitle());
		details.setDescription(problem.getDescription());
		details.setAddress(problem.getAddress());
		
		details.setCategory(
				problem.getCategory() != null ? problem.getCategory().getName() : null);
		
		details.setPriority(
				problem.getCategory() != null && problem.getCategory().getLevel() != null
						? problem.getCategory().getLevel().name()
						: null);
		
		details.setStatus(orgWork.isCompleted() ? "Completed" : "In Progress");
		details.setCompany(orgWork.getOrganization().getCompanyName());
		
		details.setImagePaths(orgWork.getImages().stream()
				.map(OrganizationImages::getImagePath)
				.collect(Collectors.toList()));

		return details;
	}

	@Transactional
	@Override
	public void markAssignmentCompleted(Long organizationWorkId) {
		OrganizationWork orgWork = owr.findById(organizationWorkId)
				.orElseThrow(() -> new ResourceNotFoundException(
						"OrganizationWork",
						"id",
						String.valueOf(organizationWorkId)));

		orgWork.setCompleted(true);
		owr.save(orgWork);
	}
}