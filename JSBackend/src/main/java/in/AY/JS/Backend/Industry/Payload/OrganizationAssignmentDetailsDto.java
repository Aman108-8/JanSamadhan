package in.AY.JS.Backend.Industry.payload;

import java.util.List;

public class OrganizationAssignmentDetailsDto 
{
	private Long organizationWorkId;
	private int problemId;
	private String title;
	private String description;
	private String address;
	private String category;
	private String priority;
	private String status;
	private String company;
	private List<String> imagePaths;
	
	public Long getOrganizationWorkId() {
		return organizationWorkId;
	}
	public void setOrganizationWorkId(Long organizationWorkId) {
		this.organizationWorkId = organizationWorkId;
	}
	public int getProblemId() {
		return problemId;
	}
	public void setProblemId(int problemId) {
		this.problemId = problemId;
	}
	public String getTitle() {
		return title;
	}
	public void setTitle(String title) {
		this.title = title;
	}
	public String getDescription() {
		return description;
	}
	public void setDescription(String description) {
		this.description = description;
	}
	public String getAddress() {
		return address;
	}
	public void setAddress(String address) {
		this.address = address;
	}
	public String getCategory() {
		return category;
	}
	public void setCategory(String category) {
		this.category = category;
	}
	public String getPriority() {
		return priority;
	}
	public void setPriority(String priority) {
		this.priority = priority;
	}
	public String getStatus() {
		return status;
	}
	public void setStatus(String status) {
		this.status = status;
	}
	public String getCompany() {
		return company;
	}
	public void setCompany(String company) {
		this.company = company;
	}
	public List<String> getImagePaths() {
		return imagePaths;
	}
	public void setImagePaths(List<String> imagePaths) {
		this.imagePaths = imagePaths;
	}
}
