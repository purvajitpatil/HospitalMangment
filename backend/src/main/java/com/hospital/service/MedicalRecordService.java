package com.hospital.service;

import com.hospital.dto.MedicalRecordDto;
import com.hospital.model.Doctor;
import com.hospital.model.MedicalRecord;
import com.hospital.model.Patient;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.MedicalRecordRepository;
import com.hospital.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MedicalRecordService {

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    public MedicalRecordDto createMedicalRecord(MedicalRecordDto dto) {
        MedicalRecord record = dtoToEntity(dto);
        MedicalRecord saved = medicalRecordRepository.save(record);
        return entityToDto(saved);
    }

    public List<MedicalRecordDto> getAllRecords() {
        return medicalRecordRepository.findAll().stream().map(this::entityToDto).collect(Collectors.toList());
    }

    public List<MedicalRecordDto> getRecordsByPatient(Long patientId) {
        return medicalRecordRepository.findByPatientId(patientId).stream().map(this::entityToDto).collect(Collectors.toList());
    }

    public MedicalRecordDto getMedicalRecord(Long id) {
        MedicalRecord record = medicalRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Medical record not found with id: " + id));
        return entityToDto(record);
    }

    public MedicalRecordDto updateMedicalRecord(Long id, MedicalRecordDto dto) {
        MedicalRecord record = medicalRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Medical record not found with id: " + id));

        record.setTitle(dto.getTitle());
        record.setDescription(dto.getDescription());
        record.setDiagnosis(dto.getDiagnosis());
        record.setPrescription(dto.getPrescription());
        record.setTestResults(dto.getTestResults());
        record.setFilePath(dto.getFilePath());
        record.setAiSummary(dto.getAiSummary());
        record.setRecordDate(dto.getRecordDate());

        // allow reassignment
        if (dto.getPatientId() != null) {
            Patient patient = patientRepository.findById(dto.getPatientId())
                    .orElseThrow(() -> new RuntimeException("Patient not found"));
            record.setPatient(patient);
        }
        if (dto.getDoctorId() != null) {
            Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                    .orElseThrow(() -> new RuntimeException("Doctor not found"));
            record.setDoctor(doctor);
        }

        MedicalRecord updated = medicalRecordRepository.save(record);
        return entityToDto(updated);
    }

    public void deleteMedicalRecord(Long id) {
        MedicalRecord record = medicalRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Medical record not found with id: " + id));
        medicalRecordRepository.delete(record);
    }

    private MedicalRecord dtoToEntity(MedicalRecordDto dto) {
        MedicalRecord record = new MedicalRecord();
        record.setId(dto.getId());
        record.setTitle(dto.getTitle());
        record.setDescription(dto.getDescription());
        record.setDiagnosis(dto.getDiagnosis());
        record.setPrescription(dto.getPrescription());
        record.setTestResults(dto.getTestResults());
        record.setFilePath(dto.getFilePath());
        record.setAiSummary(dto.getAiSummary());
        record.setRecordDate(dto.getRecordDate());

        if (dto.getPatientId() != null) {
            Patient patient = patientRepository.findById(dto.getPatientId())
                    .orElseThrow(() -> new RuntimeException("Patient not found"));
            record.setPatient(patient);
        }
        if (dto.getDoctorId() != null) {
            Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                    .orElseThrow(() -> new RuntimeException("Doctor not found"));
            record.setDoctor(doctor);
        }
        return record;
    }

    private MedicalRecordDto entityToDto(MedicalRecord record) {
        MedicalRecordDto dto = new MedicalRecordDto();
        dto.setId(record.getId());
        dto.setTitle(record.getTitle());
        dto.setDescription(record.getDescription());
        dto.setDiagnosis(record.getDiagnosis());
        dto.setPrescription(record.getPrescription());
        dto.setTestResults(record.getTestResults());
        dto.setFilePath(record.getFilePath());
        dto.setAiSummary(record.getAiSummary());
        dto.setRecordDate(record.getRecordDate());

        if (record.getPatient() != null) {
            dto.setPatientId(record.getPatient().getId());
            dto.setPatientName(record.getPatient().getUser().getFirstName() + " " + record.getPatient().getUser().getLastName());
        }
        if (record.getDoctor() != null) {
            dto.setDoctorId(record.getDoctor().getId());
            dto.setDoctorName("Dr. " + record.getDoctor().getUser().getFirstName() + " " + record.getDoctor().getUser().getLastName());
        }
        return dto;
    }
}


