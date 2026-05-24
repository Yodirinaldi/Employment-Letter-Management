import React, { useState } from "react";
import { Employee, Contract } from "../types";
import Step1Template, { TemplateData } from "./contract-generator/Step1Template";
import Step2Employee, { EmployeeDataOverride } from "./contract-generator/Step2Employee";
import Step3Parameters from "./contract-generator/Step3Parameters";
import Step4ReviewWorkspace from "./contract-generator/Step4ReviewWorkspace";

interface ContractGeneratorProps {
  employees: Employee[];
  onSaveContract: (newContract: any) => Promise<any>;
  initialEmployeeNik?: string;
}

export default function ContractGenerator({ employees, onSaveContract, initialEmployeeNik }: ContractGeneratorProps) {
  const [template, setTemplate] = useState<TemplateData | null>(null);
  
  const [selectedEmpNik, setSelectedEmpNik] = useState<string>(initialEmployeeNik || "");
  const [employeeData, setEmployeeData] = useState<EmployeeDataOverride>({
    nik: "",
    name: "",
    placeOfBirth: "",
    dateOfBirth: "",
    gender: "Laki-laki",
    address: "",
    rt: "",
    rw: "",
    village: "",
    district: "",
    city: "",
    province: ""
  });

  // Keep track of initializing so we don't trigger multiple times unnecessarilly
  React.useEffect(() => {
     if (initialEmployeeNik) {
        handleSelectEmployee(initialEmployeeNik);
     }
  }, [initialEmployeeNik]); // Run when this prop changes

  
  const [parameters, setParameters] = useState<Record<string, string>>({});

  const updateParametersWithEmployeeData = (currentParams: Record<string, string>, empData: EmployeeDataOverride) => {
      const next = { ...currentParams };
      
      const normalize = (s: string) => s.toLowerCase().trim();

      const nameKeys = ['nama', 'nama_karyawan', 'nama_pekerja', 'nama_calon_karyawan'];
      const nikKeys = ['nik', 'nik_ktp', 'no_ktp'];
      const ttlKeys = ['ttl', 'tempat_tanggal_lahir'];
      const placeOfBirthKeys = ['tempat_lahir', 'tempat lahir'];
      const dateOfBirthKeys = ['tanggal_lahir', 'tanggal lahir'];
      const genderKeys = ['jenis_kelamin', 'kelamin', 'gender'];
      const addrKeys = ['alamat', 'alamat_ktp', 'alamat_jalan', 'alamat ktp'];
      const rtRwKeys = ['rt_rw', 'rtrw', 'rt/rw', 'rt / rw'];
      const rtKeys = ['rt'];
      const rwKeys = ['rw'];
      const villageKeys = ['kelurahan', 'desa', 'kel_desa', 'kelurahan_desa', 'kelurahan_atau_desa', 'kelurahan atau desa'];
      const districtKeys = ['kecamatan'];
      const cityKeys = ['kota', 'kabupaten', 'kab_kota', 'kabupaten_kota'];
      const provinceKeys = ['provinsi'];

      Object.keys(next).forEach(originalKey => {
         const k = normalize(originalKey);
         if (nameKeys.includes(k)) next[originalKey] = empData.name;
         if (nikKeys.includes(k)) next[originalKey] = empData.nik;
         if (placeOfBirthKeys.includes(k)) next[originalKey] = empData.placeOfBirth;
         if (dateOfBirthKeys.includes(k)) next[originalKey] = empData.dateOfBirth;
         if (ttlKeys.includes(k)) {
             next[originalKey] = empData.placeOfBirth && empData.dateOfBirth ? `${empData.placeOfBirth}, ${empData.dateOfBirth}` : empData.placeOfBirth || empData.dateOfBirth || "";
         }
         if (genderKeys.includes(k)) next[originalKey] = empData.gender;
         if (addrKeys.includes(k)) next[originalKey] = empData.address;
         if (rtRwKeys.includes(k)) next[originalKey] = empData.rt && empData.rw ? `${empData.rt}/${empData.rw}` : empData.rt || empData.rw || "";
         if (rtKeys.includes(k)) next[originalKey] = empData.rt;
         if (rwKeys.includes(k)) next[originalKey] = empData.rw;
         if (villageKeys.includes(k)) next[originalKey] = empData.village;
         if (districtKeys.includes(k)) next[originalKey] = empData.district;
         if (cityKeys.includes(k)) next[originalKey] = empData.city;
         if (provinceKeys.includes(k)) next[originalKey] = empData.province;
      });

      return next;
  };

  const handleTemplateSelected = (tpl: TemplateData) => {
    setTemplate(tpl);
    // Initialize parameters
    const initParams: Record<string, string> = {};
    tpl.mappings.forEach(m => {
       initParams[m] = "";
    });
    // Auto-fill existing employee data
    setParameters(updateParametersWithEmployeeData(initParams, employeeData));
  };

  const handleSelectEmployee = (nik: string) => {
    setSelectedEmpNik(nik);
    const emp = employees.find(e => e.nik === nik);
    if (emp) {
      const newEmpData = {
         nik: emp.nik || "",
         name: emp.name || "",
         placeOfBirth: emp.placeOfBirth || "",
         dateOfBirth: emp.dateOfBirth || "",
         gender: emp.gender || "Laki-laki",
         address: emp.address || "",
         rt: emp.rt || "",
         rw: emp.rw || "",
         village: emp.village || "",
         district: emp.district || "",
         city: emp.city || "",
         province: emp.province || ""
      };
      setEmployeeData(newEmpData);
      
      // Auto-fill mappings if template was chosen
      setParameters(prev => updateParametersWithEmployeeData(prev, newEmpData));
    } else {
      setEmployeeData({ 
         nik: "", name: "", placeOfBirth: "", dateOfBirth: "", gender: "Laki-laki", 
         address: "", rt: "", rw: "", village: "", district: "", city: "", province: "" 
      });
    }
  };

  const handleChangeEmployeeData = (field: keyof EmployeeDataOverride, value: string) => {
     setEmployeeData(prev => {
        const newData = { ...prev, [field]: value };
        setParameters(prevParams => updateParametersWithEmployeeData(prevParams, newData));
        return newData;
     });
  };

  const handleChangeParameter = (key: string, value: string) => {
     setParameters(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveContractToDb = async (data: any) => {
     await onSaveContract(data);
     alert("Kontrak berhasil difinalisasi dan disimpan ke dalam database sistem!");
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in pb-12" id="contract_generator_dashboard">
      
      {/* Intro Header */}
      <div className="bg-[#161618] border border-slate-800 rounded-3xl p-6 relative overflow-hidden" id="gen_intro_card">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-500" />
        <div className="flex flex-col space-y-2">
           <h2 className="font-sans font-bold text-xl text-white tracking-tight">AI Contract Drafting & Generator Hub</h2>
           <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
             Buat Draf Employee Letter dengan template berformat Word (.docx), pilih karyawan dari database secara mudah, muat ulang parameter Excel, dan lakukan due diligence kepatuhan hukum.
           </p>
        </div>
      </div>

      <Step1Template onTemplateSelected={handleTemplateSelected} />

      <Step2Employee 
         employees={employees}
         selectedEmpNik={selectedEmpNik}
         onSelectEmployee={handleSelectEmployee}
         employeeData={employeeData}
         onChangeEmployeeData={handleChangeEmployeeData}
      />

      <Step3Parameters 
         mappings={template?.mappings || []}
         parameters={parameters}
         onChangeParameter={handleChangeParameter}
         onSyncEmployeeData={() => {
             setParameters(prev => updateParametersWithEmployeeData(prev, employeeData));
             alert("Parameter berhasil diselaraskan dengan data KTP (Langkah 2)!");
         }}
      />

      <Step4ReviewWorkspace 
         template={template}
         employeeData={employeeData?.nik ? employeeData : null}
         parameters={parameters}
         onSaveContractToDb={handleSaveContractToDb}
      />
    </div>
  );
}
