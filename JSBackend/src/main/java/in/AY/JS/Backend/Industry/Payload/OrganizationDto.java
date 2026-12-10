package in.AY.JS.Backend.Industry.payload;


public class OrganizationDto 
{
	private int id;
    
    private String companyName;

    private String email;

    private String password;
    
    private Long organizationWorkId;

	public int getId() {
		return id;
	}

	public void setId(int id) {
		this.id = id;
	}

	public String getCompanyName() {
		return companyName;
	}

	public void setCompanyName(String companyName) {
		this.companyName = companyName;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getPassword() {
		return password;
	}

	public void setPassword(String password) {
		this.password = password;
	}

	public Long getOrganizationWorkId() {
		return organizationWorkId;
	}

	public void setOrganizationWorkId(Long organizationWorkId) {
		this.organizationWorkId = organizationWorkId;
	}
	
	
}
