package in.AY.JS.Backend.Industry.Controller;


import java.io.IOException;
import java.io.InputStream;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StreamUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import in.AY.JS.Backend.Industry.Service.OrganizationService;
import in.AY.JS.Backend.Industry.payload.OrganizationAssignmentDetailsDto;
import in.AY.JS.Backend.Industry.payload.OrganizationWorkDto;
import in.AY.JS.Backend.Problem.Payload.ProblemDto;
import in.AY.JS.Backend.Problem.Service.FileImageService;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/industry/organization")
public class OrganizationAssignmentController
{
	@Autowired
	OrganizationService organizationService;

	@Autowired
	private FileImageService fileImageService;

	@Value("${project.industry.uploads}")
	private String imagesPath;
	
	@GetMapping("/{organizationId}/projects")
	public ResponseEntity<List<ProblemDto>> getAllProjects(@PathVariable int organizationId)
	{
		return ResponseEntity.ok(organizationService.getAllProject(organizationId));
	}

	@PostMapping("/{OrganizationId}/Problem/{ProblemId}")
	public ResponseEntity<OrganizationWorkDto> addProject(@PathVariable int OrganizationId, @PathVariable int ProblemId)
	{
		OrganizationWorkDto orgDto = organizationService.acceptProject(OrganizationId, ProblemId);
		return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(orgDto);
	}
	
	@PostMapping("/{organizationWorkId}/Problem")
    public ResponseEntity<Map<String, String>> addAssignmentImages(
    		@PathVariable Long organizationWorkId,
    		@RequestParam("file") MultipartFile file) throws IOException {
    	String fileName = organizationService.addAssignmentImages(organizationWorkId, file);
    	
    	return ResponseEntity
    			.status(HttpStatus.CREATED)
    			.body(Map.of("fileName", fileName));
    }

	@GetMapping("/assignments/{organizationWorkId}")
	public ResponseEntity<OrganizationAssignmentDetailsDto> getAssignmentDetails(
			@PathVariable Long organizationWorkId) {
		return ResponseEntity.ok(organizationService.getAssignmentDetails(organizationWorkId));
	}

	@PutMapping("/assignments/{organizationWorkId}/complete")
	public ResponseEntity<Void> markAssignmentCompleted(
			@PathVariable Long organizationWorkId) {
		organizationService.markAssignmentCompleted(organizationWorkId);
		return ResponseEntity.noContent().build();
	}

	@GetMapping("/images/{imageName}")
	public void getAssignmentImage(
			@PathVariable String imageName,
			HttpServletResponse response) throws IOException {
		if (imageName.isBlank() || imageName.contains("/") || imageName.contains("\\")
				|| imageName.equals(".") || imageName.equals("..")) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid image name");
		}

		String fullPath = imagesPath + File.separator + imageName;
		String contentType = Files.probeContentType(Paths.get(fullPath));
		response.setContentType(contentType != null
				? contentType
				: MediaType.APPLICATION_OCTET_STREAM_VALUE);

		try (InputStream image = fileImageService.getResource(imagesPath, imageName)) {
			StreamUtils.copy(image, response.getOutputStream());
		}
	}
	
	@GetMapping("/projects/{organizationId}")
	public ResponseEntity<List<ProblemDto>> getAssignmentUpdate(@PathVariable int organizationId)
	{
		return ResponseEntity.ok(organizationService.getAllProject(organizationId));
	}
}
