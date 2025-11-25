public with sharing class LoanApplicationController {
    
    // Wrapper classes
    public class LoanApplicationWrapper {
        @AuraEnabled public String id { get; set; }
        @AuraEnabled public PersonalInfoWrapper personalInfo { get; set; }
        @AuraEnabled public EmploymentInfoWrapper employmentInfo { get; set; }
        @AuraEnabled public FinancialInfoWrapper financialInfo { get; set; }
        @AuraEnabled public LoanDetailsWrapper loanDetails { get; set; }
        @AuraEnabled public String status { get; set; }
        @AuraEnabled public String createdDate { get; set; }
        @AuraEnabled public String lastModified { get; set; }
    }
    
    public class PersonalInfoWrapper {
        @AuraEnabled public String firstName { get; set; }
        @AuraEnabled public String lastName { get; set; }
        @AuraEnabled public String email { get; set; }
        @AuraEnabled public String phone { get; set; }
        @AuraEnabled public String ssn { get; set; }
        @AuraEnabled public String dateOfBirth { get; set; }
        @AuraEnabled public AddressWrapper address { get; set; }
    }
    
    public class AddressWrapper {
        @AuraEnabled public String street { get; set; }
        @AuraEnabled public String city { get; set; }
        @AuraEnabled public String state { get; set; }
        @AuraEnabled public String zipCode { get; set; }
    }
    
    public class EmploymentInfoWrapper {
        @AuraEnabled public String employerName { get; set; }
        @AuraEnabled public String jobTitle { get; set; }
        @AuraEnabled public String employmentType { get; set; }
        @AuraEnabled public Decimal monthlyIncome { get; set; }
        @AuraEnabled public Decimal yearsEmployed { get; set; }
        @AuraEnabled public String employerPhone { get; set; }
    }
    
    public class FinancialInfoWrapper {
        @AuraEnabled public Decimal annualIncome { get; set; }
        @AuraEnabled public Decimal otherIncome { get; set; }
        @AuraEnabled public Decimal monthlyExpenses { get; set; }
        @AuraEnabled public Decimal creditScore { get; set; }
        @AuraEnabled public Decimal existingDebts { get; set; }
        @AuraEnabled public AssetsWrapper assets { get; set; }
    }
    
    public class AssetsWrapper {
        @AuraEnabled public Decimal checking { get; set; }
        @AuraEnabled public Decimal savings { get; set; }
        @AuraEnabled public Decimal investments { get; set; }
        @AuraEnabled public Decimal realEstate { get; set; }
    }
    
    public class LoanDetailsWrapper {
        @AuraEnabled public Decimal loanAmount { get; set; }
        @AuraEnabled public String loanPurpose { get; set; }
        @AuraEnabled public Decimal loanTerm { get; set; }
        @AuraEnabled public Decimal interestRate { get; set; }
    }
    
    @AuraEnabled
    public static String createLoanApplication(String applicationDataJson) {
        try {
            // Deserialize JSON to wrapper class
            LoanApplicationWrapper appData = (LoanApplicationWrapper) JSON.deserialize(
                applicationDataJson, 
                LoanApplicationWrapper.class
            );
            
            Loan_Application__c loanApp = new Loan_Application__c();
            
            // Personal Info
            if (appData.personalInfo != null) {
                loanApp.First_Name__c = appData.personalInfo.firstName;
                loanApp.Last_Name__c = appData.personalInfo.lastName;
                loanApp.Email__c = appData.personalInfo.email;
                loanApp.Phone__c = appData.personalInfo.phone;
                loanApp.SSN__c = appData.personalInfo.ssn;
                
                if (String.isNotBlank(appData.personalInfo.dateOfBirth)) {
                    try {
                        loanApp.Date_of_Birth__c = Date.valueOf(appData.personalInfo.dateOfBirth);
                    } catch (Exception e) {
                        System.debug('Invalid date format for dateOfBirth: ' + e.getMessage());
                    }
                }
                
                // Address
                if (appData.personalInfo.address != null) {
                    loanApp.Street_Address__c = appData.personalInfo.address.street;
                    loanApp.City__c = appData.personalInfo.address.city;
                    loanApp.State__c = appData.personalInfo.address.state;
                    loanApp.ZIP_Code__c = appData.personalInfo.address.zipCode;
                }
            }
            
            // Employment Info
            if (appData.employmentInfo != null) {
                loanApp.Employer_Name__c = appData.employmentInfo.employerName;
                loanApp.Job_Title__c = appData.employmentInfo.jobTitle;
                loanApp.Employment_Type__c = appData.employmentInfo.employmentType;
                loanApp.Monthly_Income__c = appData.employmentInfo.monthlyIncome;
                loanApp.Years_Employed__c = appData.employmentInfo.yearsEmployed;
                loanApp.Employer_Phone__c = appData.employmentInfo.employerPhone;
            }
            
            // Financial Info
            if (appData.financialInfo != null) {
                loanApp.Annual_Income__c = appData.financialInfo.annualIncome;
                loanApp.Other_Income__c = appData.financialInfo.otherIncome;
                loanApp.Monthly_Expenses__c = appData.financialInfo.monthlyExpenses;
                loanApp.Credit_Score__c = appData.financialInfo.creditScore;
                loanApp.Existing_Debts__c = appData.financialInfo.existingDebts;
                
                // Assets
                if (appData.financialInfo.assets != null) {
                    loanApp.Checking_Balance__c = appData.financialInfo.assets.checking;
                    loanApp.Savings_Balance__c = appData.financialInfo.assets.savings;
                    loanApp.Investments_Balance__c = appData.financialInfo.assets.investments;
                    loanApp.Real_Estate_Value__c = appData.financialInfo.assets.realEstate;
                }
            }
            
            // Loan Details
            if (appData.loanDetails != null) {
                loanApp.Loan_Amount__c = appData.loanDetails.loanAmount;
                loanApp.Loan_Purpose__c = appData.loanDetails.loanPurpose;
                loanApp.Loan_Term__c = appData.loanDetails.loanTerm;
                loanApp.Interest_Rate__c = appData.loanDetails.interestRate;
            }
            
            // Status
            loanApp.Status__c = 'Submitted';
            
            insert loanApp;
            
            return loanApp.Id;
        } catch (Exception e) {
            System.debug('Error details: ' + e.getMessage());
            System.debug('Stack trace: ' + e.getStackTraceString());
            throw new AuraHandledException('Error creating loan application: ' + e.getMessage());
        }
    }
}
