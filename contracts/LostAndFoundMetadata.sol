// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title LostAndFoundMetadata
/// @notice 분실물의 핵심 이력만 온체인에 기록. 상세정보는 metadataURI(오프체인)로 참조.
contract LostAndFoundMetadata {
    address public immutable admin;

    enum Status {
        Registered, // 0
        Requested,  // 1
        Returned    // 2
    }

    struct Item {
        string metadataURI;
        address registrant;
        uint256 registeredAt;
        Status status;
        address returnedTo;
        bool exists;
    }

    // itemId(string) => Item
    mapping(string => Item) private items;

    error NotAdmin();
    error ItemExists();
    error ItemNotFound();
    error InvalidStatus();

    event ItemRegistered(
        string itemId,
        string metadataURI,
        address indexed registrant,
        uint256 timestamp
    );
    event OwnershipRequested(
        string itemId,
        string requestHash,
        address indexed requester,
        uint256 timestamp
    );
    event ItemReturned(
        string itemId,
        address indexed returnedTo,
        uint256 timestamp
    );

    constructor() {
        admin = msg.sender;
    }

    modifier onlyAdmin() {
        if (msg.sender != admin) revert NotAdmin();
        _;
    }

    /// @notice [관리자] 분실물 등록 (metadataURI만 저장)
    function registerItem(string memory itemId, string memory metadataURI)
        external
        onlyAdmin
    {
        if (items[itemId].exists) revert ItemExists();
        items[itemId] = Item({
            metadataURI: metadataURI,
            registrant: msg.sender,
            registeredAt: block.timestamp,
            status: Status.Registered,
            returnedTo: address(0),
            exists: true
        });
        emit ItemRegistered(itemId, metadataURI, msg.sender, block.timestamp);
    }

    /// @notice [사용자] 소유권 확인 요청 (요청 내용 해시만 기록)
    function requestOwnership(string memory itemId, string memory requestHash)
        external
    {
        Item storage item = items[itemId];
        if (!item.exists) revert ItemNotFound();
        if (item.status == Status.Returned) revert InvalidStatus();
        item.status = Status.Requested;
        emit OwnershipRequested(itemId, requestHash, msg.sender, block.timestamp);
    }

    /// @notice [관리자] 소유권 확인 후 반환 처리
    function returnItem(string memory itemId, address returnedTo)
        external
        onlyAdmin
    {
        Item storage item = items[itemId];
        if (!item.exists) revert ItemNotFound();
        if (item.status == Status.Returned) revert InvalidStatus();
        item.status = Status.Returned;
        item.returnedTo = returnedTo;
        emit ItemReturned(itemId, returnedTo, block.timestamp);
    }

    /// @notice 분실물 단건 조회
    function getItem(string memory itemId)
        external
        view
        returns (
            string memory metadataURI,
            address registrant,
            uint256 registeredAt,
            Status status,
            address returnedTo,
            bool exists
        )
    {
        Item memory item = items[itemId];
        return (
            item.metadataURI,
            item.registrant,
            item.registeredAt,
            item.status,
            item.returnedTo,
            item.exists
        );
    }
}
