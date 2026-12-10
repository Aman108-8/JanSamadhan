package in.AY.JS.Backend.Industry.payload;

import java.time.LocalDateTime;


import in.AY.JS.Backend.Industry.Entity.OrganizationWork;
public class OrganizationImagesDto 
{
	private Long id;

    private String imagePath;

    private OrganizationWork organizationWork;

    private LocalDateTime uploadedAt;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getImagePath() {
		return imagePath;
	}

	public void setImagePath(String imagePath) {
		this.imagePath = imagePath;
	}

	public OrganizationWork getOrganizationWork() {
		return organizationWork;
	}

	public void setOrganizationWork(OrganizationWork organizationWork) {
		this.organizationWork = organizationWork;
	}

	public LocalDateTime getUploadedAt() {
		return uploadedAt;
	}

	public void setUploadedAt(LocalDateTime uploadedAt) {
		this.uploadedAt = uploadedAt;
	}
}
