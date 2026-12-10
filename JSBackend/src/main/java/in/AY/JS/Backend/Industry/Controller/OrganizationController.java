package in.AY.JS.Backend.Industry.Controller;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import in.AY.JS.Backend.Industry.Service.OrganizationService;
import in.AY.JS.Backend.Industry.payload.OrganizationDto;
import in.AY.JS.Backend.Problem.Payload.ProblemDto;

@RestController
@RequestMapping("/auth/organization")
public class OrganizationController
{
	@Autowired
	private OrganizationService os;
	
	@PostMapping("/register")
	public ResponseEntity<OrganizationDto> createUser(@RequestBody OrganizationDto orgDto)
	{
		OrganizationDto CreateOrgDto = this.os.registerNewUser(orgDto);
		return new ResponseEntity<>(CreateOrgDto, HttpStatus.CREATED);
	}
	
	@PostMapping("/login")
	public ResponseEntity<OrganizationDto> CreateToken(@RequestBody OrganizationDto orgDto)
	{
		OrganizationDto loginOrgDto = this.os.loginUser(orgDto);
		return new ResponseEntity<OrganizationDto>(loginOrgDto, HttpStatus.OK);
	}
	
	@GetMapping
    public ResponseEntity<List<ProblemDto>> getAllProblems() {

        return ResponseEntity.ok(
                os.getAllProblems()
        );
    }

    @PostMapping("/{organizationWorkId}/Problem")
    public ResponseEntity<Map<String, String>> addAssignmentImages(
    		@PathVariable Long organizationWorkId,
    		@RequestParam("file") MultipartFile file) throws IOException {
    	String fileName = os.addAssignmentImages(organizationWorkId, file);
    	return ResponseEntity
    			.status(HttpStatus.CREATED)
    			.body(Map.of("fileName", fileName));
    }
}
